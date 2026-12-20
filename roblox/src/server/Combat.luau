-- Armes côté serveur : inventaire, validation des tirs, dégâts, roquettes
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local Workspace = game:GetService("Workspace")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Config = require(Shared:WaitForChild("Config"))
local Remotes = require(Shared:WaitForChild("Remotes"))

local W = Config.Weapons
local Combat = {}

-- Rappels fournis par le module des manches
Combat.canDamage = function(_attacker: Player?, _victim: Player): boolean
	return true
end
Combat.onDeath = function(_victim: Player, _killer: Player?, _weapon: string?, _headshot: boolean) end

type Inv = {
	mag: { [string]: number },
	res: { [string]: number },
	has: { [string]: boolean },
	equipped: string,
	lastShot: number,
	reloadToken: number,
	reloading: boolean,
}
local inv: { [Player]: Inv } = {}
local lastHit: { [Model]: { attacker: Player?, weapon: string?, headshot: boolean, t: number } } = {}

local INF = -1 -- réserve infinie dans les attributs

-------------------------------------------------------------------------------
-- Inventaire (répliqué via les attributs du joueur)
-------------------------------------------------------------------------------
local function sync(player: Player, key: string)
	local i = inv[player]
	if not i then
		return
	end
	player:SetAttribute("Has_" .. key, i.has[key] == true)
	player:SetAttribute("Mag_" .. key, i.mag[key] or 0)
	local r = i.res[key] or 0
	player:SetAttribute("Res_" .. key, if r == math.huge then INF else r)
end

local function getInv(player: Player): Inv
	local i = inv[player]
	if not i then
		i = { mag = {}, res = {}, has = {}, equipped = "pistol", lastShot = 0, reloadToken = 0, reloading = false }
		inv[player] = i
	end
	return i
end

function Combat.getEquipped(player: Player): string?
	local i = inv[player]
	return i and i.equipped
end

local function rightHand(char: Model): BasePart?
	return (char:FindFirstChild("RightHand") or char:FindFirstChild("Right Arm")) :: BasePart?
end

-- Modèle d'arme low-poly soudé à la main droite, bras levé
local function attachGun(player: Player, key: string)
	local char = player.Character
	if not char then
		return
	end
	local old = char:FindFirstChild("Gun")
	if old then
		old:Destroy()
	end
	local hand = rightHand(char)
	if not hand then
		return
	end
	local w = W[key]
	local len = w.length
	local model = Instance.new("Model")
	model.Name = "Gun"
	local function gp(size: Vector3, offset: CFrame, color: Color3, name: string): Part
		local p = Instance.new("Part")
		p.Name = name
		p.Size = size
		p.Color = color
		p.Material = Enum.Material.SmoothPlastic
		p.CanCollide = false
		p.CanQuery = false
		p.CanTouch = false
		p.Massless = true
		p:SetAttribute("Offset", offset)
		p.Parent = model
		return p
	end
	local body = gp(Vector3.new(0.35, 0.45, len), CFrame.new(), w.color, "Body")
	local barrel = gp(Vector3.new(0.18, 0.18, len * 0.45), CFrame.new(0, 0.08, -len * 0.7), Color3.fromRGB(35, 35, 40), "Barrel")
	local grip = gp(Vector3.new(0.25, 0.6, 0.3), CFrame.new(0, -0.4, len * 0.2), Color3.fromRGB(40, 36, 32), "Grip")
	if key == "sniper" or key == "ar" then
		gp(Vector3.new(0.2, 0.2, len * 0.35), CFrame.new(0, 0.33, -len * 0.05), Color3.fromRGB(25, 25, 25), "Scope")
	end
	if key == "rocket" then
		body.Shape = Enum.PartType.Cylinder
		body.Size = Vector3.new(len, 0.6, 0.6)
		body:SetAttribute("Offset", CFrame.Angles(0, math.rad(90), 0))
		barrel.Transparency = 1
	end
	local muzzle = Instance.new("Attachment")
	muzzle.Name = "Muzzle"
	muzzle.Position = Vector3.new(0, 0.08, -len * 0.92)
	body.Parent = model
	muzzle.Parent = body
	model.PrimaryPart = body
	-- position : poignée dans la main, canon vers l'avant (bras levé)
	local handOffset = CFrame.new(0, -0.35, 0) * CFrame.Angles(math.rad(-90), 0, 0) * CFrame.new(0, 0.1, -len * 0.25)
	for _, p in model:GetChildren() do
		if p:IsA("BasePart") then
			local off = p:GetAttribute("Offset") :: CFrame
			local wd = Instance.new("Weld")
			wd.Part0 = hand
			wd.Part1 = p
			wd.C0 = handOffset * off
			wd.Parent = p
		end
	end
	grip.Name = "Grip"
	model.Parent = char
end

-- Lève le bras droit pour tenir l'arme
local function raiseArm(char: Model)
	local upper = char:FindFirstChild("RightUpperArm")
	local m = upper and upper:FindFirstChild("RightShoulder")
	if m and m:IsA("Motor6D") and not m:GetAttribute("Raised") then
		m.C0 = m.C0 * CFrame.Angles(math.rad(90), 0, 0)
		m:SetAttribute("Raised", true)
		return
	end
	local torso = char:FindFirstChild("Torso")
	local m6 = torso and torso:FindFirstChild("Right Shoulder")
	if m6 and m6:IsA("Motor6D") and not m6:GetAttribute("Raised") then
		m6.C0 = m6.C0 * CFrame.Angles(0, 0, math.rad(90))
		m6:SetAttribute("Raised", true)
	end
end

function Combat.equip(player: Player, key: string)
	local i = getInv(player)
	if not i.has[key] then
		return
	end
	i.equipped = key
	i.reloading = false
	i.reloadToken += 1
	player:SetAttribute("ReloadEnd", 0)
	player:SetAttribute("Equipped", key)
	attachGun(player, key)
end

function Combat.giveWeapon(player: Player, key: string, equipIt: boolean?): boolean
	local i = getInv(player)
	local w = W[key]
	if not w then
		return false
	end
	if i.has[key] then
		-- déjà possédée : on donne des munitions
		if w.reserve == math.huge then
			return false
		end
		local before = i.res[key]
		i.res[key] = math.min(w.reserve, i.res[key] + w.mag * 2)
		sync(player, key)
		return i.res[key] > before
	end
	i.has[key] = true
	i.mag[key] = w.mag
	i.res[key] = w.startReserve
	sync(player, key)
	if equipIt then
		Combat.equip(player, key)
	end
	return true
end

-- Munitions : fraction de la réserve maximale pour chaque arme possédée
function Combat.addAmmo(player: Player, fraction: number): boolean
	local i = getInv(player)
	local gained = false
	for key in i.has do
		local w = W[key]
		if w.reserve ~= math.huge and i.res[key] < w.reserve then
			i.res[key] = math.min(w.reserve, i.res[key] + math.ceil(w.reserve * fraction))
			gained = true
			sync(player, key)
		end
	end
	return gained
end

function Combat.resetInventory(player: Player, loadout: string?)
	local i = getInv(player)
	i.reloadToken += 1
	i.reloading = false
	for _, key in Config.WeaponOrder do
		i.has[key] = nil
		i.mag[key] = 0
		i.res[key] = 0
		sync(player, key)
	end
	player:SetAttribute("Shield", 0)
	Combat.giveWeapon(player, "pistol")
	if loadout and loadout ~= "pistol" and W[loadout] then
		Combat.giveWeapon(player, loadout)
		Combat.equip(player, loadout)
	else
		Combat.equip(player, "pistol")
	end
end

function Combat.setupCharacter(player: Player, char: Model)
	local hum = char:WaitForChild("Humanoid") :: Humanoid
	hum.MaxHealth = Config.Player.maxHealth
	hum.Health = hum.MaxHealth
	hum.WalkSpeed = Config.Player.walkSpeed
	hum.UseJumpPower = true
	hum.JumpPower = Config.Player.jumpPower
	hum.BreakJointsOnDeath = false
	player:SetAttribute("Shield", 0)
	task.defer(raiseArm, char)
	hum.Died:Connect(function()
		local info = lastHit[char]
		lastHit[char] = nil
		local killer, weapon, headshot = nil, nil, false
		if info and os.clock() - info.t < 10 and info.attacker ~= player then
			killer, weapon, headshot = info.attacker, info.weapon, info.headshot
		end
		Combat.onDeath(player, killer, weapon, headshot)
	end)
	char.Destroying:Connect(function()
		lastHit[char] = nil
	end)
end

function Combat.protect(char: Model, seconds: number)
	local ff = Instance.new("ForceField")
	ff.Visible = true
	ff.Parent = char
	task.delay(seconds, function()
		if ff.Parent then
			ff:Destroy()
		end
	end)
end

-------------------------------------------------------------------------------
-- Dégâts
-------------------------------------------------------------------------------
local function aliveHumanoid(char: Model?): Humanoid?
	if not char then
		return nil
	end
	local hum = char:FindFirstChildOfClass("Humanoid")
	if hum and hum.Health > 0 then
		return hum
	end
	return nil
end

function Combat.heal(player: Player, amount: number): boolean
	local hum = aliveHumanoid(player.Character)
	if not hum or hum.Health >= hum.MaxHealth then
		return false
	end
	hum.Health = math.min(hum.MaxHealth, hum.Health + amount)
	return true
end

function Combat.addShield(player: Player, amount: number): boolean
	local s = player:GetAttribute("Shield") or 0
	if s >= Config.Player.maxShield then
		return false
	end
	player:SetAttribute("Shield", math.min(Config.Player.maxShield, s + amount))
	return true
end

-- Applique des dégâts. Retourne true si la cible est tuée.
function Combat.damage(victim: Player, amount: number, attacker: Player?, weapon: string?, headshot: boolean, fromPos: Vector3?): (boolean, boolean)
	local char = victim.Character
	local hum = aliveHumanoid(char)
	if not hum or not char then
		return false, false
	end
	if attacker ~= victim and not Combat.canDamage(attacker, victim) then
		return false, false
	end
	if char:FindFirstChildOfClass("ForceField") then
		return false, false
	end
	amount = math.floor(amount + 0.5)
	if amount <= 0 then
		return false, false
	end
	local shield = victim:GetAttribute("Shield") or 0
	if shield > 0 then
		local absorbed = math.min(shield, amount)
		victim:SetAttribute("Shield", shield - absorbed)
		amount -= absorbed
	end
	lastHit[char] = { attacker = attacker, weapon = weapon, headshot = headshot, t = os.clock() }
	if amount > 0 then
		hum.Health = math.max(0, hum.Health - amount)
	end
	Remotes.Damaged:FireClient(victim, fromPos)
	return true, hum.Health <= 0
end

local function falloff(w, dist: number): number
	local f = w.falloff
	if dist <= f[1] then
		return 1
	end
	if dist >= f[2] then
		return f[3]
	end
	return 1 - (1 - f[3]) * (dist - f[1]) / (f[2] - f[1])
end

-------------------------------------------------------------------------------
-- Validation des tirs
-------------------------------------------------------------------------------
local function worldParams(exclude: { Instance }): RaycastParams
	local params = RaycastParams.new()
	params.FilterType = Enum.RaycastFilterType.Exclude
	local list = table.clone(exclude)
	for _, p in Players:GetPlayers() do
		if p.Character then
			table.insert(list, p.Character)
		end
	end
	local pk = Workspace:FindFirstChild("Pickups")
	if pk then
		table.insert(list, pk)
	end
	local fx = Workspace:FindFirstChild("Effects")
	if fx then
		table.insert(list, fx)
	end
	params.FilterDescendantsInstances = list
	return params
end

local function lineClear(a: Vector3, b: Vector3, params: RaycastParams): boolean
	local d = b - a
	if d.Magnitude < 0.5 then
		return true
	end
	local hit = Workspace:Raycast(a, d, params)
	return hit == nil or (hit.Position - a).Magnitude >= d.Magnitude - 2.5
end

local function characterOf(part: Instance): (Model?, Player?)
	local model = part:FindFirstAncestorOfClass("Model")
	while model and not model:FindFirstChildOfClass("Humanoid") do
		model = model:FindFirstAncestorOfClass("Model")
	end
	if not model then
		return nil, nil
	end
	return model, Players:GetPlayerFromCharacter(model)
end

local rockets = {}
local effectsFolder: Folder

local function explode(pos: Vector3, owner: Player, key: string, direct: Player?)
	local w = W[key]
	local pr = w.projectile
	Remotes.Effect:FireAllClients("explode", pos, pr.radius)
	local params = worldParams({})
	local hitAny, killedAny = false, false
	for _, p in Players:GetPlayers() do
		local char = p.Character
		local root = char and char:FindFirstChild("HumanoidRootPart") :: BasePart?
		if root and aliveHumanoid(char) then
			local d = (root.Position - pos).Magnitude
			if d < pr.radius and (p == direct or lineClear(pos, root.Position, params)) then
				local k = if p == direct then 1 else 1 - 0.7 * (d / pr.radius)
				local dmg = w.damage * k
				if p == owner then
					dmg *= pr.selfDamageMult
				end
				local hit, killed = Combat.damage(p, dmg, owner, key, false, pos)
				if hit and p ~= owner then
					hitAny = true
					killedAny = killedAny or killed
				end
				if p == owner or Combat.canDamage(owner, p) then
					local dir = (root.Position - pos)
					dir = if dir.Magnitude > 0.1 then dir.Unit else Vector3.yAxis
					local push = (dir + Vector3.new(0, 0.6, 0)).Unit * pr.knockback * (1 - 0.5 * d / pr.radius)
					Remotes.Knockback:FireClient(p, push)
				end
			end
		end
	end
	if hitAny then
		Remotes.HitMarker:FireClient(owner, false, killedAny)
	end
end

local function spawnRocket(owner: Player, key: string, origin: Vector3, dir: Vector3)
	local w = W[key]
	local p = Instance.new("Part")
	p.Name = "Rocket"
	p.Size = Vector3.new(0.6, 0.6, 2)
	p.Color = Color3.fromRGB(154, 154, 106)
	p.Material = Enum.Material.Metal
	p.Anchored = true
	p.CanCollide = false
	p.CanQuery = false
	p.CanTouch = false
	p.CFrame = CFrame.lookAt(origin, origin + dir)
	local fire = Instance.new("Fire")
	fire.Size = 3
	fire.Heat = 0
	fire.Parent = p
	p.Parent = effectsFolder
	table.insert(rockets, { part = p, owner = owner, key = key, pos = origin, vel = dir * w.projectile.speed, travelled = 0, range = w.range })
end

local function stepRockets(dt: number)
	for i = #rockets, 1, -1 do
		local r = rockets[i]
		local step = r.vel * dt
		local params = RaycastParams.new()
		params.FilterType = Enum.RaycastFilterType.Exclude
		local ex: { Instance } = { effectsFolder }
		if r.owner.Character then
			table.insert(ex, r.owner.Character)
		end
		local pk = Workspace:FindFirstChild("Pickups")
		if pk then
			table.insert(ex, pk)
		end
		params.FilterDescendantsInstances = ex
		local hit = Workspace:Raycast(r.pos, step, params)
		r.travelled += step.Magnitude
		if hit or r.travelled > r.range or not r.owner.Parent then
			local pos = if hit then hit.Position - step.Unit * 0.3 else r.pos + step
			local direct = nil
			if hit then
				local _, pl = characterOf(hit.Instance)
				direct = pl
			end
			r.part:Destroy()
			table.remove(rockets, i)
			if r.owner.Parent then
				explode(pos, r.owner, r.key, direct)
			end
		else
			r.pos += step
			r.part.CFrame = CFrame.lookAt(r.pos, r.pos + r.vel)
		end
	end
end

local function onFire(player: Player, key: any, origin: any, shots: any)
	if typeof(key) ~= "string" or typeof(origin) ~= "Vector3" or typeof(shots) ~= "table" then
		return
	end
	local i = inv[player]
	local w = W[key]
	if not i or not w or i.equipped ~= key or not i.has[key] or i.reloading then
		return
	end
	local char = player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart") :: BasePart?
	if not root or not aliveHumanoid(char) then
		return
	end
	local now = os.clock()
	if now - i.lastShot < (60 / w.rpm) * 0.75 then
		return
	end
	if i.mag[key] <= 0 then
		return
	end
	if (origin - root.Position).Magnitude > 14 then
		return
	end
	if #shots < 1 or #shots > w.pellets then
		return
	end
	i.lastShot = now
	i.mag[key] -= 1
	sync(player, key)
	-- tirer révèle : fin de la protection d'apparition
	local ff = char and char:FindFirstChildOfClass("ForceField")
	if ff then
		ff:Destroy()
	end

	if w.projectile then
		local target = shots[1]
		if typeof(target) ~= "table" or typeof(target.pos) ~= "Vector3" then
			return
		end
		local dir = target.pos - origin
		if dir.Magnitude < 0.1 then
			return
		end
		spawnRocket(player, key, origin, dir.Unit)
		Remotes.Effect:FireAllClients("rocketShot", player, key, origin)
		return
	end

	local params = worldParams({})
	local ends = {}
	local perVictim: { [Player]: { dmg: number, head: boolean, pos: Vector3 } } = {}
	for _, s in shots do
		if typeof(s) ~= "table" or typeof(s.pos) ~= "Vector3" then
			continue
		end
		local pos: Vector3 = s.pos
		local dist = (pos - origin).Magnitude
		if dist > w.range + 10 then
			pos = origin + (pos - origin).Unit * w.range
			dist = w.range
		end
		table.insert(ends, pos)
		local hitPart = s.hit
		if typeof(hitPart) ~= "Instance" or not hitPart:IsA("BasePart") then
			continue
		end
		local model, victim = characterOf(hitPart)
		if not model or not victim or victim == player or not aliveHumanoid(model) then
			continue
		end
		-- tolérance de latence : l'impact doit être proche de la partie touchée
		if (pos - hitPart.Position).Magnitude > hitPart.Size.Magnitude / 2 + 12 then
			continue
		end
		if not lineClear(origin, pos, params) then
			continue
		end
		local head = hitPart.Name == "Head"
		local dmg = w.damage * falloff(w, dist) * (if head then w.headMult else 1)
		local acc = perVictim[victim]
		if acc then
			acc.dmg += dmg
			acc.head = acc.head or head
		else
			perVictim[victim] = { dmg = dmg, head = head, pos = pos }
		end
	end
	Remotes.Effect:FireAllClients("shot", player, key, origin, ends)
	for victim, a in perVictim do
		local hit, killed = Combat.damage(victim, a.dmg, player, key, a.head, origin)
		if hit then
			Remotes.HitMarker:FireClient(player, a.head, killed)
		end
	end
end

local function onReload(player: Player)
	local i = inv[player]
	if not i or i.reloading then
		return
	end
	local key = i.equipped
	local w = W[key]
	if not w or i.mag[key] >= w.mag or i.res[key] <= 0 then
		return
	end
	i.reloading = true
	i.reloadToken += 1
	local token = i.reloadToken
	player:SetAttribute("ReloadEnd", Workspace:GetServerTimeNow() + w.reload)
	task.delay(w.reload, function()
		if inv[player] ~= i or i.reloadToken ~= token or i.equipped ~= key then
			return
		end
		i.reloading = false
		local need = w.mag - i.mag[key]
		local take = math.min(need, i.res[key])
		i.mag[key] += take
		if i.res[key] ~= math.huge then
			i.res[key] -= take
		end
		player:SetAttribute("ReloadEnd", 0)
		sync(player, key)
	end)
end

function Combat.start()
	effectsFolder = Workspace:FindFirstChild("Effects") or Instance.new("Folder")
	effectsFolder.Name = "Effects"
	effectsFolder.Parent = Workspace
	Remotes.Fire.OnServerEvent:Connect(onFire)
	Remotes.Reload.OnServerEvent:Connect(onReload)
	Remotes.Equip.OnServerEvent:Connect(function(player, key)
		if typeof(key) == "string" and W[key] and player.Character then
			local i = inv[player]
			if i and i.equipped ~= key then
				Combat.equip(player, key)
			end
		end
	end)
	RunService.Heartbeat:Connect(stepRockets)
	Players.PlayerRemoving:Connect(function(player)
		inv[player] = nil
	end)
end

function Combat.clearRockets()
	for _, r in rockets do
		r.part:Destroy()
	end
	table.clear(rockets)
end

return Combat
