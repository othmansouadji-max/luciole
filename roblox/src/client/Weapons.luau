-- Tir côté client : visée, dispersion, recul, prédiction des munitions
local ContextActionService = game:GetService("ContextActionService")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")
local Workspace = game:GetService("Workspace")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Config = require(Shared:WaitForChild("Config"))
local Remotes = require(Shared:WaitForChild("Remotes"))
local Effects = require(script.Parent:WaitForChild("Effects"))

local W = Config.Weapons
local player = Players.LocalPlayer

local Weapons = {
	aiming = false,
	scoped = false,
	spread = 0,
	blocked = false, -- interface ouverte : pas de tir
}

local firing = false
local lastShotAt = 0
local nextShot = 0
local bloom = 0
local pred: { [string]: number } = {}

local function equipped(): string
	return player:GetAttribute("Equipped") or "pistol"
end

function Weapons.has(key: string): boolean
	return player:GetAttribute("Has_" .. key) == true
end

function Weapons.mag(key: string): number
	local a = player:GetAttribute("Mag_" .. key) or 0
	local p = pred[key]
	if p == nil then
		return a
	end
	return math.min(a, p)
end

function Weapons.reserve(key: string): number
	return player:GetAttribute("Res_" .. key) or 0
end

function Weapons.reloading(): boolean
	local t = player:GetAttribute("ReloadEnd") or 0
	return t > Workspace:GetServerTimeNow()
end

local function character(): (Model?, Humanoid?, BasePart?)
	local char = player.Character
	if not char then
		return nil, nil, nil
	end
	local hum = char:FindFirstChildOfClass("Humanoid")
	local root = char:FindFirstChild("HumanoidRootPart") :: BasePart?
	if not hum or hum.Health <= 0 or not root then
		return nil, nil, nil
	end
	return char, hum, root
end

local function rayParams(char: Model): RaycastParams
	local params = RaycastParams.new()
	params.FilterType = Enum.RaycastFilterType.Exclude
	local list: { Instance } = { char }
	for _, n in { "LocalEffects", "Effects", "Pickups", "Zone" } do
		local f = Workspace:FindFirstChild(n)
		if f then
			table.insert(list, f)
		end
	end
	params.FilterDescendantsInstances = list
	return params
end

local function currentSpread(hum: Humanoid): number
	local w = W[equipped()]
	if not w then
		return 0
	end
	local moving = hum.MoveDirection.Magnitude > 0.1
	local air = hum.FloorMaterial == Enum.Material.Air
	local s = w.spread + bloom
	if moving then
		s += w.spreadMove
	end
	if air then
		s += w.spreadMove * 1.5
	end
	if Weapons.aiming then
		s *= w.adsSpread
	end
	return math.min(s, w.spreadMax + w.spreadMove * 2.5)
end

local function cone(dir: Vector3, angle: number): Vector3
	if angle <= 0 then
		return dir
	end
	local cf = CFrame.lookAt(Vector3.zero, dir)
	local a = math.random() * math.pi * 2
	local r = math.sqrt(math.random()) * angle
	return (cf * CFrame.Angles(0, 0, a) * CFrame.Angles(r, 0, 0)).LookVector
end

function Weapons.reload()
	local key = equipped()
	local w = W[key]
	if not w or Weapons.reloading() then
		return
	end
	if Weapons.mag(key) >= w.mag or Weapons.reserve(key) == 0 then
		return
	end
	Remotes.Reload:FireServer()
	Effects.sound("reload")
end

function Weapons.equip(key: string)
	if not Weapons.has(key) or key == equipped() then
		return
	end
	Remotes.Equip:FireServer(key)
	nextShot = os.clock() + 0.25
end

function Weapons.cycle(dir: number)
	local cur = table.find(Config.WeaponOrder, equipped()) or 1
	local n = #Config.WeaponOrder
	for i = 1, n do
		local idx = ((cur - 1 + dir * i) % n) + 1
		local k = Config.WeaponOrder[idx]
		if Weapons.has(k) then
			Weapons.equip(k)
			return
		end
	end
end

local function shoot()
	local char, hum, root = character()
	if not char or not hum or not root then
		return
	end
	local key = equipped()
	local w = W[key]
	if not w then
		return
	end
	local now = os.clock()
	if now < nextShot or Weapons.reloading() then
		return
	end
	if Weapons.mag(key) <= 0 then
		nextShot = now + 0.3
		Effects.sound("empty")
		Weapons.reload()
		return
	end
	nextShot = now + 60 / w.rpm
	lastShotAt = now
	pred[key] = Weapons.mag(key) - 1

	local cam = Workspace.CurrentCamera
	local vp = cam.ViewportSize
	local ray = cam:ViewportPointToRay(vp.X / 2, vp.Y / 2)
	local params = rayParams(char)
	local aimHit = Workspace:Raycast(ray.Origin, ray.Direction * 2000, params)
	local target = if aimHit then aimHit.Position else ray.Origin + ray.Direction * 2000
	local origin = root.Position + Vector3.new(0, 1.5, 0) + root.CFrame.RightVector * 0.8
	-- si la cible est derrière l'épaule (mur très proche), on tire depuis la tête
	if (target - origin):Dot(ray.Direction) < 0 then
		origin = root.Position + Vector3.new(0, 1.5, 0)
	end
	local baseDir = (target - origin).Unit
	local muzzle = Effects.muzzleOf(char) or origin
	local spread = currentSpread(hum)

	local shots = {}
	if w.projectile then
		table.insert(shots, { pos = origin + cone(baseDir, spread) * 50 })
	else
		for _ = 1, w.pellets do
			local dir = cone(baseDir, spread)
			local hit = Workspace:Raycast(origin, dir * w.range, params)
			local pos = if hit then hit.Position else origin + dir * w.range
			local hitPart = nil
			if hit then
				local model = hit.Instance:FindFirstAncestorOfClass("Model")
				if model and model:FindFirstChildOfClass("Humanoid") then
					hitPart = hit.Instance
				end
			end
			table.insert(shots, { hit = hitPart, pos = pos })
			Effects.tracer(muzzle, pos, nil, if key == "sniper" then 0.2 else nil)
			if hit then
				Effects.impact(pos)
			end
		end
	end
	Remotes.Fire:FireServer(key, origin, shots)
	Effects.muzzle(muzzle)
	Effects.sound(key)

	-- recul et dispersion
	bloom = math.min(bloom + w.spreadPerShot, w.spreadMax)
	local kick = w.recoil * (if Weapons.aiming then 0.6 else 1)
	cam.CFrame = cam.CFrame * CFrame.Angles(kick, (math.random() - 0.5) * kick * 0.5, 0)
	Effects.shake(kick * 3)

	if not w.auto then
		firing = false
	end
	if pred[key] <= 0 then
		task.delay(0.15, Weapons.reload)
	end
end

local function setAim(on: boolean)
	Weapons.aiming = on
	local w = W[equipped()]
	Weapons.scoped = on and w ~= nil and w.scope == true
end

function Weapons.start()
	-- synchronisation de la prédiction avec le serveur
	for _, key in Config.WeaponOrder do
		player:GetAttributeChangedSignal("Mag_" .. key):Connect(function()
			local a = player:GetAttribute("Mag_" .. key) or 0
			local p = pred[key]
			-- baisse : toujours ; hausse (rechargement) : seulement hors rafale en cours
			if p == nil or a < p or os.clock() - lastShotAt > 0.4 then
				pred[key] = a
			end
		end)
	end
	player:GetAttributeChangedSignal("Equipped"):Connect(function()
		setAim(Weapons.aiming)
		bloom = 0
	end)

	UserInputService.InputBegan:Connect(function(input, processed)
		if input.UserInputType == Enum.UserInputType.MouseButton1 then
			if not processed and not Weapons.blocked then
				firing = true
			end
		elseif input.UserInputType == Enum.UserInputType.MouseButton2 then
			if not processed and not Weapons.blocked then
				setAim(true)
			end
		elseif not processed and input.UserInputType == Enum.UserInputType.Keyboard then
			local kc = input.KeyCode
			if kc == Enum.KeyCode.R then
				Weapons.reload()
			else
				local digits = { Enum.KeyCode.One, Enum.KeyCode.Two, Enum.KeyCode.Three, Enum.KeyCode.Four, Enum.KeyCode.Five, Enum.KeyCode.Six }
				local idx = table.find(digits, kc)
				if idx then
					Weapons.equip(Config.WeaponOrder[idx])
				end
			end
		end
	end)
	UserInputService.InputEnded:Connect(function(input)
		if input.UserInputType == Enum.UserInputType.MouseButton1 then
			firing = false
		elseif input.UserInputType == Enum.UserInputType.MouseButton2 then
			setAim(false)
		end
	end)
	UserInputService.InputChanged:Connect(function(input, processed)
		if input.UserInputType == Enum.UserInputType.MouseWheel and not processed and not Weapons.blocked then
			Weapons.cycle(if input.Position.Z > 0 then -1 else 1)
		end
	end)

	-- Mobile et manette
	local function bind(name: string, title: string, handler, ...)
		ContextActionService:BindAction(name, handler, true, ...)
		ContextActionService:SetTitle(name, title)
	end
	bind("AreneFire", "Tir", function(_, state)
		if state == Enum.UserInputState.Begin then
			firing = true
		elseif state == Enum.UserInputState.End or state == Enum.UserInputState.Cancel then
			firing = false
		end
		return Enum.ContextActionResult.Sink
	end, Enum.KeyCode.ButtonR2)
	bind("AreneAim", "Viser", function(_, state)
		if state == Enum.UserInputState.Begin then
			setAim(not Weapons.aiming)
		end
		return Enum.ContextActionResult.Sink
	end, Enum.KeyCode.ButtonL2)
	bind("AreneReload", "Rech.", function(_, state)
		if state == Enum.UserInputState.Begin then
			Weapons.reload()
		end
		return Enum.ContextActionResult.Sink
	end, Enum.KeyCode.ButtonX)
	bind("AreneNext", "Arme", function(_, state)
		if state == Enum.UserInputState.Begin then
			Weapons.cycle(1)
		end
		return Enum.ContextActionResult.Sink
	end, Enum.KeyCode.ButtonY)
	pcall(function()
		ContextActionService:SetPosition("AreneFire", UDim2.new(1, -150, 1, -230))
		ContextActionService:SetPosition("AreneAim", UDim2.new(1, -230, 1, -170))
		ContextActionService:SetPosition("AreneReload", UDim2.new(1, -230, 1, -250))
		ContextActionService:SetPosition("AreneNext", UDim2.new(1, -150, 1, -310))
	end)

	RunService.RenderStepped:Connect(function(dt)
		local _, hum = character()
		local w = W[equipped()]
		if w then
			bloom = math.max(0, bloom - w.spreadRecover * dt)
		end
		Weapons.spread = if hum then currentSpread(hum) else 0
		if Weapons.blocked then
			firing = false
			if Weapons.aiming then
				setAim(false)
			end
		end
		if firing and hum then
			shoot()
		end
	end)
end

return Weapons
