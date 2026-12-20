-- Caméra à la troisième personne par-dessus l'épaule, visée, lunette, sprint, spectateur
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")
local Workspace = game:GetService("Workspace")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Config = require(Shared:WaitForChild("Config"))
local Remotes = require(Shared:WaitForChild("Remotes"))
local Weapons = require(script.Parent:WaitForChild("Weapons"))
local Effects = require(script.Parent:WaitForChild("Effects"))

local player = Players.LocalPlayer
local View = {
	freeMouse = false, -- interface ouverte (boutique, vote)
	spectateTarget = nil :: Player?,
}

local BASE_FOV = 70
local offset = Vector3.new(2.2, 0.6, 0)
local sprintHeld = false
local spectating = false

local function setTransparency(char: Model, value: number)
	for _, d in char:GetDescendants() do
		if d:IsA("BasePart") or d:IsA("Decal") then
			d.LocalTransparencyModifier = value
		end
	end
end

local function arenaPlayers(): { Player }
	local res = {}
	for _, p in Players:GetPlayers() do
		if p ~= player and p:GetAttribute("InArena") and p.Character then
			local hum = p.Character:FindFirstChildOfClass("Humanoid")
			if hum and hum.Health > 0 then
				table.insert(res, p)
			end
		end
	end
	return res
end

function View.nextSpectate(dir: number)
	local list = arenaPlayers()
	if #list == 0 then
		View.spectateTarget = nil
		return
	end
	local i = table.find(list, View.spectateTarget) or 0
	i = ((i - 1 + dir) % #list) + 1
	View.spectateTarget = list[i]
end

function View.toggleSpectate()
	if spectating then
		spectating = false
		View.spectateTarget = nil
	elseif player:GetAttribute("Spectating") then
		spectating = true
		View.nextSpectate(1)
	end
end

function View.isSpectating(): boolean
	return spectating and View.spectateTarget ~= nil
end

local function step(dt: number)
	local cam = Workspace.CurrentCamera
	local char = player.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	local root = char and char:FindFirstChild("HumanoidRootPart") :: BasePart?

	-- mode spectateur
	if spectating then
		if not player:GetAttribute("Spectating") then
			spectating = false
			View.spectateTarget = nil
		else
			local t = View.spectateTarget
			local th = t and t.Character and t.Character:FindFirstChildOfClass("Humanoid")
			if not th or th.Health <= 0 or not t or not t:GetAttribute("InArena") then
				View.nextSpectate(1)
				t = View.spectateTarget
				th = t and t.Character and t.Character:FindFirstChildOfClass("Humanoid")
			end
			if th then
				cam.CameraSubject = th
				UserInputService.MouseBehavior = Enum.MouseBehavior.Default
				UserInputService.MouseIconEnabled = true
				return
			end
			spectating = false
		end
	end
	if hum and cam.CameraSubject ~= hum then
		cam.CameraSubject = hum
	end

	if not hum or not root or hum.Health <= 0 then
		UserInputService.MouseBehavior = Enum.MouseBehavior.Default
		UserInputService.MouseIconEnabled = true
		return
	end

	local phase = Remotes.State:GetAttribute("Phase")
	local free = View.freeMouse or phase == "intermission"
	Weapons.blocked = free
	if free then
		UserInputService.MouseBehavior = Enum.MouseBehavior.Default
		UserInputService.MouseIconEnabled = true
		hum.AutoRotate = true
		cam.FieldOfView = BASE_FOV
		UserInputService.MouseDeltaSensitivity = 1
		setTransparency(char, 0)
		return
	end

	UserInputService.MouseBehavior = Enum.MouseBehavior.LockCenter
	UserInputService.MouseIconEnabled = false

	-- le personnage regarde dans la direction de la caméra
	hum.AutoRotate = false
	local look = cam.CFrame.LookVector
	local yaw = math.atan2(-look.X, -look.Z)
	root.CFrame = CFrame.new(root.Position) * CFrame.Angles(0, yaw, 0)

	-- visée
	local key = player:GetAttribute("Equipped") or "pistol"
	local w = Config.Weapons[key]
	local aiming = Weapons.aiming
	local zoom = if aiming and w then w.zoom else 1
	local targetOffset = if aiming then Vector3.new(1.8, 0.8, 0) else Vector3.new(2.2, 0.6, 0)
	offset = offset:Lerp(targetOffset, math.min(1, dt * 12))
	hum.CameraOffset = offset
	local dist = if aiming then 6 else 10
	player.CameraMinZoomDistance = dist
	player.CameraMaxZoomDistance = dist
	local fov = BASE_FOV / zoom
	cam.FieldOfView = cam.FieldOfView + (fov - cam.FieldOfView) * math.min(1, dt * 14)
	UserInputService.MouseDeltaSensitivity = if Weapons.scoped then 0.25 else (if aiming then 0.7 else 1)
	setTransparency(char, if Weapons.scoped and cam.FieldOfView < BASE_FOV / 2 then 1 else 0)

	-- vitesse
	local moving = hum.MoveDirection.Magnitude > 0.1
	if aiming then
		hum.WalkSpeed = Config.Player.aimSpeed
	elseif sprintHeld and moving then
		hum.WalkSpeed = Config.Player.sprintSpeed
	else
		hum.WalkSpeed = Config.Player.walkSpeed
	end

	cam.CFrame = cam.CFrame * Effects.shakeStep(dt)
end

function View.start()
	UserInputService.InputBegan:Connect(function(input, processed)
		if input.KeyCode == Enum.KeyCode.LeftShift or input.KeyCode == Enum.KeyCode.ButtonL3 then
			sprintHeld = true
		elseif processed then
			return
		elseif input.KeyCode == Enum.KeyCode.V then
			View.toggleSpectate()
		elseif spectating and (input.UserInputType == Enum.UserInputType.MouseButton1 or input.KeyCode == Enum.KeyCode.ButtonR1) then
			View.nextSpectate(1)
		end
	end)
	UserInputService.InputEnded:Connect(function(input)
		if input.KeyCode == Enum.KeyCode.LeftShift or input.KeyCode == Enum.KeyCode.ButtonL3 then
			sprintHeld = false
		end
	end)
	RunService:BindToRenderStep("AreneCamera", Enum.RenderPriority.Camera.Value + 1, step)

	-- recul d'une explosion
	Remotes.Knockback.OnClientEvent:Connect(function(v: Vector3)
		local char = player.Character
		local root = char and char:FindFirstChild("HumanoidRootPart") :: BasePart?
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		if root and hum then
			hum:ChangeState(Enum.HumanoidStateType.Freefall)
			root.AssemblyLinearVelocity = root.AssemblyLinearVelocity + v
		end
	end)
end

return View
