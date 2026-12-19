-- Effets visuels et sonores côté client
local Debris = game:GetService("Debris")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local SoundService = game:GetService("SoundService")
local TweenService = game:GetService("TweenService")
local Workspace = game:GetService("Workspace")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Config = require(Shared:WaitForChild("Config"))
local Remotes = require(Shared:WaitForChild("Remotes"))

local Effects = {}
local player = Players.LocalPlayer

local folder = Instance.new("Folder")
folder.Name = "LocalEffects"
folder.Parent = Workspace

local function basePart(): Part
	local p = Instance.new("Part")
	p.Anchored = true
	p.CanCollide = false
	p.CanQuery = false
	p.CanTouch = false
	p.CastShadow = false
	p.Material = Enum.Material.Neon
	return p
end

-- Son 2D (interface) ou 3D (à une position)
function Effects.sound(name: string, pos: Vector3?, volumeMult: number?)
	local def = Config.Sounds[name]
	if not def then
		return
	end
	local s = Instance.new("Sound")
	s.SoundId = def.id
	s.PlaybackSpeed = def.speed * (0.95 + math.random() * 0.1)
	s.Volume = def.volume * (volumeMult or 1)
	if pos then
		local a = Instance.new("Part")
		a.Anchored = true
		a.CanCollide = false
		a.CanQuery = false
		a.CanTouch = false
		a.Transparency = 1
		a.Size = Vector3.one
		a.Position = pos
		a.Parent = folder
		s.RollOffMaxDistance = 400
		s.RollOffMinDistance = 15
		s.Parent = a
		s:Play()
		Debris:AddItem(a, 3)
	else
		s.Parent = SoundService
		s:Play()
		Debris:AddItem(s, 3)
	end
end

function Effects.tracer(a: Vector3, b: Vector3, color: Color3?, width: number?)
	local d = b - a
	local len = d.Magnitude
	if len < 0.5 then
		return
	end
	local p = basePart()
	local w = width or 0.12
	p.Size = Vector3.new(w, w, len)
	p.CFrame = CFrame.lookAt(a + d / 2, b)
	p.Color = color or Color3.fromRGB(255, 230, 150)
	p.Transparency = 0.2
	p.Parent = folder
	TweenService:Create(p, TweenInfo.new(0.09), { Transparency = 1 }):Play()
	Debris:AddItem(p, 0.12)
end

function Effects.impact(pos: Vector3, color: Color3?)
	local p = basePart()
	p.Shape = Enum.PartType.Ball
	p.Size = Vector3.one * 0.5
	p.Position = pos
	p.Color = color or Color3.fromRGB(255, 210, 120)
	p.Parent = folder
	TweenService:Create(p, TweenInfo.new(0.15), { Transparency = 1, Size = Vector3.one * 1.2 }):Play()
	Debris:AddItem(p, 0.2)
end

function Effects.muzzle(pos: Vector3)
	local p = basePart()
	p.Shape = Enum.PartType.Ball
	p.Size = Vector3.one * 0.8
	p.Position = pos
	p.Color = Color3.fromRGB(255, 200, 90)
	p.Parent = folder
	local l = Instance.new("PointLight")
	l.Color = p.Color
	l.Range = 10
	l.Brightness = 3
	l.Parent = p
	Debris:AddItem(p, 0.05)
end

function Effects.explosion(pos: Vector3, radius: number)
	local e = Instance.new("Explosion")
	e.BlastPressure = 0
	e.BlastRadius = 0
	e.DestroyJointRadiusPercent = 0
	e.Position = pos
	e.Parent = folder
	local ball = basePart()
	ball.Shape = Enum.PartType.Ball
	ball.Size = Vector3.one * 2
	ball.Position = pos
	ball.Color = Color3.fromRGB(255, 150, 60)
	ball.Transparency = 0.1
	ball.Parent = folder
	TweenService:Create(ball, TweenInfo.new(0.35, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
		Size = Vector3.one * radius * 1.6,
		Transparency = 1,
	}):Play()
	Debris:AddItem(ball, 0.4)
	-- secousse caméra si proche
	local cam = Workspace.CurrentCamera
	local dist = (cam.CFrame.Position - pos).Magnitude
	if dist < radius * 3 then
		Effects.shake(math.clamp(1 - dist / (radius * 3), 0, 1) * 0.6)
	end
end

local shakeAmount = 0
function Effects.shake(amount: number)
	shakeAmount = math.max(shakeAmount, amount)
end
function Effects.shakeStep(dt: number): CFrame
	if shakeAmount <= 0.001 then
		return CFrame.identity
	end
	local s = shakeAmount
	shakeAmount = math.max(0, shakeAmount - dt * 2.5)
	return CFrame.Angles((math.random() - 0.5) * s * 0.05, (math.random() - 0.5) * s * 0.05, 0)
end

-- Bout du canon d'un personnage (ou position approximative)
function Effects.muzzleOf(char: Model?): Vector3?
	if not char then
		return nil
	end
	local gun = char:FindFirstChild("Gun")
	local body = gun and gun:FindFirstChild("Body")
	local att = body and body:FindFirstChild("Muzzle") :: Attachment?
	if att then
		return att.WorldPosition
	end
	local root = char:FindFirstChild("HumanoidRootPart") :: BasePart?
	return root and root.Position + Vector3.new(0, 1.5, 0)
end

function Effects.start()
	Remotes.Effect.OnClientEvent:Connect(function(kind: string, a, b, c, d)
		if kind == "shot" then
			local shooter: Player, key: string, origin: Vector3, ends = a, b, c, d
			if shooter == player then
				return
			end
			local from = Effects.muzzleOf(shooter.Character) or origin
			for _, e in ends do
				Effects.tracer(from, e)
				Effects.impact(e)
			end
			Effects.muzzle(from)
			Effects.sound(key, from)
		elseif kind == "rocketShot" then
			local shooter: Player, key: string, origin: Vector3 = a, b, c
			if shooter ~= player then
				Effects.sound(key, origin)
			end
		elseif kind == "explode" then
			Effects.explosion(a, b)
		end
	end)
end

return Effects
