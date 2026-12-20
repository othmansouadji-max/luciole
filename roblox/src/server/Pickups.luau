-- Objets à ramasser : armes (touche E), soins, boucliers, munitions (au contact)
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Workspace = game:GetService("Workspace")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Config = require(Shared:WaitForChild("Config"))
local Remotes = require(Shared:WaitForChild("Remotes"))

local Pickups = {}
Pickups.canUse = function(_player: Player): boolean
	return true
end

local Combat -- injecté par start()
local folder: Folder
local list = {}

local function makeVisual(kind: string, pos: Vector3): (BasePart, Model)
	local model = Instance.new("Model")
	model.Name = "Pickup_" .. kind
	local base = Instance.new("Part")
	base.Name = "Base"
	base.Anchored = true
	base.CanCollide = false
	base.CanQuery = false
	base.Size = Vector3.new(3, 3, 3)
	base.Transparency = 1
	base.CFrame = CFrame.new(pos + Vector3.new(0, 1.8, 0))
	base.Parent = model
	model.PrimaryPart = base

	local function deco(size: Vector3, cf: CFrame, color: Color3, mat: EnumItem?): Part
		local p = Instance.new("Part")
		p.Anchored = true
		p.CanCollide = false
		p.CanQuery = false
		p.CanTouch = false
		p.Size = size
		p.CFrame = base.CFrame * cf
		p.Color = color
		p.Material = mat or Enum.Material.SmoothPlastic
		p.Parent = model
		return p
	end

	local w = Config.Weapons[kind]
	local color: Color3
	if w then
		color = w.color
		deco(Vector3.new(0.5, 0.6, w.length * 1.4), CFrame.Angles(0, math.rad(35), 0), w.color)
		deco(Vector3.new(0.25, 0.25, w.length * 0.6), CFrame.Angles(0, math.rad(35), 0) * CFrame.new(0, 0.1, -w.length * 0.9), Color3.fromRGB(35, 35, 40))
	else
		local info = Config.Pickups[kind]
		color = info.color
		deco(Vector3.new(1.8, 1.8, 1.8), CFrame.Angles(0, math.rad(45), 0), info.color, Enum.Material.Neon)
		if kind == "medkit" then
			deco(Vector3.new(1.9, 0.5, 1.2), CFrame.Angles(0, math.rad(45), 0), Color3.new(1, 1, 1))
			deco(Vector3.new(0.5, 1.9, 1.2), CFrame.Angles(0, math.rad(45), 0), Color3.new(1, 1, 1))
		end
	end
	-- socle lumineux
	local ring = deco(Vector3.new(0.2, 3.4, 3.4), CFrame.new(0, -1.7, 0) * CFrame.Angles(0, 0, math.rad(90)), color, Enum.Material.Neon)
	ring.Shape = Enum.PartType.Cylinder
	ring.Transparency = 0.4
	local light = Instance.new("PointLight")
	light.Color = color
	light.Range = 8
	light.Brightness = 1.5
	light.Parent = base

	local bb = Instance.new("BillboardGui")
	bb.Size = UDim2.fromOffset(140, 26)
	bb.StudsOffset = Vector3.new(0, 2.6, 0)
	bb.MaxDistance = 60
	bb.AlwaysOnTop = false
	local tl = Instance.new("TextLabel")
	tl.Size = UDim2.fromScale(1, 1)
	tl.BackgroundTransparency = 1
	tl.Font = Enum.Font.GothamBold
	tl.TextScaled = true
	tl.TextColor3 = Color3.new(1, 1, 1)
	tl.TextStrokeTransparency = 0.4
	tl.Text = if w then w.name else Config.Pickups[kind].label
	tl.Parent = bb
	bb.Parent = base

	model.Parent = folder
	return base, model
end

local function setVisible(model: Model, on: boolean)
	for _, d in model:GetDescendants() do
		if d:IsA("BasePart") and d.Name ~= "Base" then
			d.LocalTransparencyModifier = 0
			d.Transparency = if on then (if d.Shape == Enum.PartType.Cylinder then 0.4 else 0) else 1
		elseif d:IsA("BillboardGui") or d:IsA("PointLight") or d:IsA("ProximityPrompt") then
			d.Enabled = on
		end
	end
end

local function playerFromHit(hit: BasePart): Player?
	local model = hit:FindFirstAncestorOfClass("Model")
	if not model then
		return nil
	end
	local p = Players:GetPlayerFromCharacter(model)
	if not p then
		return nil
	end
	local hum = model:FindFirstChildOfClass("Humanoid")
	if not hum or hum.Health <= 0 then
		return nil
	end
	return p
end

local function consume(item, delay: number)
	item.active = false
	setVisible(item.model, false)
	task.delay(delay, function()
		item.active = true
		setVisible(item.model, true)
	end)
end

local function tryUse(item, player: Player): boolean
	if not item.active or not Pickups.canUse(player) then
		return false
	end
	local kind = item.kind
	local ok = false
	if Config.Weapons[kind] then
		ok = Combat.giveWeapon(player, kind, true)
		if ok then
			Remotes.Notify:FireClient(player, Config.Weapons[kind].name .. " ramassé", "pickup")
			consume(item, Config.Pickups.weaponRespawn)
		end
	elseif kind == "medkit" then
		ok = Combat.heal(player, Config.Pickups.medkit.heal)
		if ok then
			Remotes.Notify:FireClient(player, "+" .. Config.Pickups.medkit.heal .. " PV", "pickup")
			consume(item, Config.Pickups.medkit.respawn)
		end
	elseif kind == "shield" then
		ok = Combat.addShield(player, Config.Pickups.shield.amount)
		if ok then
			Remotes.Notify:FireClient(player, "+" .. Config.Pickups.shield.amount .. " bouclier", "pickup")
			consume(item, Config.Pickups.shield.respawn)
		end
	elseif kind == "ammo" then
		ok = Combat.addAmmo(player, Config.Pickups.ammo.fraction)
		if ok then
			Remotes.Notify:FireClient(player, "Munitions", "pickup")
			consume(item, Config.Pickups.ammo.respawn)
		end
	end
	return ok
end

function Pickups.start(combat, spots)
	Combat = combat
	folder = Instance.new("Folder")
	folder.Name = "Pickups"
	folder.Parent = Workspace
	for _, s in spots do
		local base, model = makeVisual(s.kind, s.pos)
		local item = { kind = s.kind, base = base, model = model, active = true }
		table.insert(list, item)
		if Config.Weapons[s.kind] then
			local prompt = Instance.new("ProximityPrompt")
			prompt.ActionText = "Ramasser"
			prompt.ObjectText = Config.Weapons[s.kind].name
			prompt.KeyboardKeyCode = Enum.KeyCode.E
			prompt.HoldDuration = 0
			prompt.MaxActivationDistance = 9
			prompt.RequiresLineOfSight = false
			prompt.Parent = base
			prompt.Triggered:Connect(function(player)
				tryUse(item, player)
			end)
		else
			base.CanTouch = true
			base.Touched:Connect(function(hit)
				local p = playerFromHit(hit)
				if p then
					tryUse(item, p)
				end
			end)
		end
	end
end

-- Remet tout en place (début de manche)
function Pickups.resetAll()
	for _, item in list do
		item.active = true
		setVisible(item.model, true)
	end
end

return Pickups
