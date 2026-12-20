-- Construction de l'arène (portage de la version web, 1 m = 3 studs)
local Workspace = game:GetService("Workspace")
local Lighting = game:GetService("Lighting")

local Config = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Config"))

local S = 3
local Map = {}

local C = {
	wall = Color3.fromRGB(216, 203, 176),
	wall2 = Color3.fromRGB(185, 196, 204),
	wall3 = Color3.fromRGB(201, 143, 107),
	floor = Color3.fromRGB(141, 122, 99),
	roof = Color3.fromRGB(111, 106, 100),
	stair = Color3.fromRGB(160, 138, 110),
	wood = Color3.fromRGB(154, 107, 63),
	crate = Color3.fromRGB(184, 138, 74),
	metal = Color3.fromRGB(125, 135, 144),
	contRed = Color3.fromRGB(181, 71, 58),
	contBlue = Color3.fromRGB(61, 111, 168),
	contGreen = Color3.fromRGB(79, 138, 74),
	contYellow = Color3.fromRGB(209, 162, 58),
	sand = Color3.fromRGB(201, 180, 122),
	rock = Color3.fromRGB(138, 133, 128),
	rock2 = Color3.fromRGB(110, 106, 102),
	trunk = Color3.fromRGB(107, 74, 43),
	leaf = Color3.fromRGB(63, 138, 58),
	leaf2 = Color3.fromRGB(90, 160, 74),
	sandbag = Color3.fromRGB(168, 154, 106),
	grass = Color3.fromRGB(111, 166, 81),
}

local folder: Folder
local function part(props): Part
	local p = Instance.new("Part")
	p.Anchored = true
	p.Material = Enum.Material.SmoothPlastic
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	for k, v in props do
		(p :: any)[k] = v
	end
	p.Parent = props.Parent or folder
	return p
end

-- Bloc aligné sur les axes, coordonnées en mètres
local function solid(x0, y0, z0, x1, y1, z1, color: Color3?, opts: { [string]: any }?)
	local size = Vector3.new(math.abs(x1 - x0), math.abs(y1 - y0), math.abs(z1 - z0)) * S
	local center = Vector3.new(x0 + x1, y0 + y1, z0 + z1) * (S / 2)
	local p = part({
		Size = size,
		CFrame = CFrame.new(center),
		Color = color or C.rock,
		Name = (opts and opts.name) or "Block",
	})
	if not color then
		p.Transparency = 1
	end
	if opts and opts.invisible then
		p.Transparency = 1
		p.CanQuery = false -- les balles traversent les murs invisibles du bord
	end
	return p
end

-- Mur avec ouvertures (portes / fenêtres)
local function wall(axis: string, a0: number, a1: number, c0: number, c1: number, y0: number, y1: number, openings, color)
	local cuts = { a0, a1 }
	for _, o in openings do
		table.insert(cuts, math.clamp(o.a, a0, a1))
		table.insert(cuts, math.clamp(o.b, a0, a1))
	end
	table.sort(cuts)
	for i = 1, #cuts - 1 do
		local p, q = cuts[i], cuts[i + 1]
		if q - p >= 0.01 then
			local mid = (p + q) / 2
			local op = nil
			for _, o in openings do
				if o.a <= mid and o.b >= mid then
					op = o
					break
				end
			end
			local spans = {}
			if not op then
				table.insert(spans, { y0, y1 })
			else
				if op.y0 > y0 + 0.01 then
					table.insert(spans, { y0, op.y0 })
				end
				if op.y1 < y1 - 0.01 then
					table.insert(spans, { op.y1, y1 })
				end
			end
			for _, sp in spans do
				if axis == "x" then
					solid(p, sp[1], c0, q, sp[2], c1, color, { name = "Wall" })
				else
					solid(c0, sp[1], p, c1, sp[2], q, color, { name = "Wall" })
				end
			end
		end
	end
end

local function windowsFor(a0, a1, y, avoid)
	local len, res = a1 - a0, {}
	for _, f in { 0.25, 0.75 } do
		local c = a0 + len * f
		local o = { a = c - 0.7, b = c + 0.7, y0 = y + 1.1, y1 = y + 2.2 }
		local blocked = false
		for _, d in avoid or {} do
			if d.a < o.b + 0.3 and d.b > o.a - 0.3 then
				blocked = true
			end
		end
		if not blocked then
			table.insert(res, o)
		end
	end
	return res
end

local function concat(...)
	local r = {}
	for _, t in { ... } do
		for _, v in t do
			table.insert(r, v)
		end
	end
	return r
end

-- Bâtiment à étages, escaliers intérieurs alternés
local function building(b)
	local cx, cz, w, d, levels = b.cx, b.cz, b.w, b.d, b.levels
	local H = 3.6
	local color = b.color or C.wall
	local doors = b.doors or { "s" }
	local x0, x1, z0, z1, t, sw = cx - w / 2, cx + w / 2, cz - d / 2, cz + d / 2, 0.3, 1.6
	local rise, run = 0.3, 0.42
	local n = math.round(H / rise)
	local function has(dir)
		return table.find(doors, dir) ~= nil
	end
	for k = 0, levels do
		local y = k * H
		local top = if k == levels then y + 1.0 else y + H
		local doorS = if k == 0 and has("s") then { { a = cx - 1.0, b = cx + 1.0, y0 = y, y1 = y + 2.5 } } else {}
		local doorN = if k == 0 and has("n") then { { a = cx - 1.0, b = cx + 1.0, y0 = y, y1 = y + 2.5 } } else {}
		local winS = if k < levels then windowsFor(x0, x1, y, doorS) else {}
		local winN = if k < levels then windowsFor(x0, x1, y, doorN) else {}
		local winW = if k < levels then windowsFor(z0 + t, z1 - t, y) else {}
		local winE = if k < levels then windowsFor(z0 + t, z1 - t, y) else {}
		wall("x", x0, x1, z0, z0 + t, y, top, concat(doorS, winS), color)
		wall("x", x0, x1, z1 - t, z1, y, top, concat(doorN, winN), color)
		wall("z", z0 + t, z1 - t, x0, x0 + t, y, top, winW, color)
		wall("z", z0 + t, z1 - t, x1 - t, x1, y, top, winE, color)
		if k == levels then
			break
		end
		local west = k % 2 == 0
		local sx0 = if west then x0 + t else x1 - t - sw
		local sx1 = sx0 + sw
		local dir = if west then 1 else -1
		local zs = if west then z0 + t + 1.0 else z1 - t - 1.0
		for i = 0, n - 1 do
			local za, zb = zs + dir * i * run, zs + dir * (i + 1) * run
			solid(sx0, y, math.min(za, zb), sx1, y + (i + 1) * rise, math.max(za, zb), C.stair, { name = "Stair" })
		end
		local fy = (k + 1) * H
		local zEnd = zs + dir * n * run
		local fc = if k + 1 == levels then C.roof else C.floor
		if west then
			solid(sx1, fy - 0.3, z0, x1, fy, z1, fc, { name = "Floor" })
			solid(sx0, fy - 0.3, zEnd, sx1, fy, z1 - t, fc, { name = "Floor" })
		else
			solid(x0, fy - 0.3, z0, sx0, fy, z1, fc, { name = "Floor" })
			solid(sx0, fy - 0.3, z0 + t, sx1, fy, zEnd, fc, { name = "Floor" })
		end
	end
end

local function setupLighting()
	Lighting.ClockTime = 14.5
	Lighting.Brightness = 2.2
	Lighting.Ambient = Color3.fromRGB(90, 90, 100)
	Lighting.OutdoorAmbient = Color3.fromRGB(140, 140, 150)
	Lighting.GlobalShadows = true
	if not Lighting:FindFirstChildOfClass("Atmosphere") then
		local a = Instance.new("Atmosphere")
		a.Density = 0.28
		a.Haze = 1
		a.Color = Color3.fromRGB(200, 215, 230)
		a.Parent = Lighting
	end
end

function Map.build()
	setupLighting()
	local old = Workspace:FindFirstChild("Arena")
	if old then
		old:Destroy()
	end
	folder = Instance.new("Folder")
	folder.Name = "Arena"
	folder.Parent = Workspace

	local random = Random.new(1337)
	local function rng(): number
		return random:NextNumber()
	end
	local HALF = Config.Arena.half / S

	-- Sol
	local ground = part({
		Name = "Ground",
		Size = Vector3.new(200 * S, 4, 200 * S),
		CFrame = CFrame.new(0, -2, 0),
		Color = C.grass,
		Material = Enum.Material.Grass,
	})
	ground:SetAttribute("Ground", true)
	for _, s in { { 0, 0, 14 }, { -12, 40, 8 }, { 40, 12, 9 }, { -45, -8, 10 }, { 18, -44, 8 } } do
		part({
			Name = "Sand",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.2, s[3] * 2 * S, s[3] * 2 * S),
			CFrame = CFrame.new(s[1] * S, 0.05, s[2] * S) * CFrame.Angles(0, 0, math.rad(90)),
			Color = C.sand,
			Material = Enum.Material.Sand,
			CanCollide = false,
			CanQuery = false,
		})
	end

	-- Bordures (murs invisibles + rochers décoratifs)
	local H = HALF
	solid(-H - 2, 0, -H - 2, H + 2, 40, -H, nil, { invisible = true, name = "Border" })
	solid(-H - 2, 0, H, H + 2, 40, H + 2, nil, { invisible = true, name = "Border" })
	solid(-H - 2, 0, -H, -H, 40, H, nil, { invisible = true, name = "Border" })
	solid(H, 0, -H, H + 2, 40, H, nil, { invisible = true, name = "Border" })
	for i = 0, 63 do
		local a = (i / 64) * math.pi * 2
		local s = 1.3 / math.max(math.abs(math.cos(a)), math.abs(math.sin(a)))
		local x = math.clamp(math.cos(a) * (H + 3) * s * 0.77, -H - 4, H + 4)
		local z = math.clamp(math.sin(a) * (H + 3) * s * 0.77, -H - 4, H + 4)
		local r = 3 + rng() * 3
		part({
			Name = "BorderRock",
			Size = Vector3.new(r * 1.6, r * (0.8 + rng() * 0.8) * 1.4, r * 1.5) * S,
			CFrame = CFrame.new(x * S, r * S * 0.4, z * S) * CFrame.Angles(rng() * 0.4, rng() * 6, rng() * 0.4),
			Color = if rng() < 0.5 then C.rock else C.rock2,
			Material = Enum.Material.Slate,
		})
	end

	-- Bâtiments
	building({ cx = 0, cz = 32, w = 7, d = 7.6, levels = 3, doors = { "s" }, color = C.wall2 }) -- tour
	building({ cx = -32, cz = 20, w = 12, d = 9, levels = 2, doors = { "s", "n" }, color = C.wall }) -- maison A
	building({ cx = 32, cz = -22, w = 12, d = 9, levels = 2, doors = { "n", "s" }, color = C.wall3 }) -- maison B
	building({ cx = 36, cz = 30, w = 7, d = 7.6, levels = 1, doors = { "s" }, color = C.wall }) -- cabane
	building({ cx = -44, cz = -6, w = 7, d = 7.6, levels = 2, doors = { "n", "s" }, color = C.wall2 }) -- poste de guet

	-- Hangar
	do
		local x0, x1, z0, z1, h, t = -36, -18, -42, -28, 7, 0.3
		wall("z", z0, z1, x0, x0 + t, 0, h, { { a = -38, b = -36, y0 = 1.2, y1 = 2.4 }, { a = -34, b = -32, y0 = 1.2, y1 = 2.4 } }, C.metal)
		wall("z", z0, z1, x1 - t, x1, 0, h, {
			{ a = -36, b = -34, y0 = 0, y1 = 2.5 },
			{ a = -40, b = -38.4, y0 = 1.2, y1 = 2.4 },
			{ a = -31, b = -29.4, y0 = 1.2, y1 = 2.4 },
		}, C.metal)
		wall("x", x0, x1, z0, z0 + t, 0, h, { { a = -32, b = -22, y0 = 0, y1 = 5 } }, C.metal)
		wall("x", x0, x1, z1 - t, z1, 0, h, { { a = -32, b = -22, y0 = 0, y1 = 5 } }, C.metal)
		solid(x0 - 0.4, h, z0 - 0.4, x1 + 0.4, h + 0.4, z1 + 0.4, C.roof, { name = "Roof" })
		local my, rise, n, run = 3.6, 0.3, 12, 0.42
		for i = 0, n - 1 do
			solid(x0 + t, 0, z0 + 1 + i * run, x0 + t + 1.6, (i + 1) * rise, z0 + 1 + (i + 1) * run, C.stair, { name = "Stair" })
		end
		local mz = z0 + 1 + n * run
		solid(x0 + t, my - 0.3, mz, x0 + 4.2, my, z1 - t, C.wood, { name = "Floor" })
		solid(x0 + 4.0, my, mz + 1.2, x0 + 4.2, my + 0.9, z1 - 1.5, C.metal)
		solid(-24, 0, -38, -22.8, 1.2, -36.8, C.crate)
		solid(-24, 1.2, -38, -22.8, 2.4, -36.8, C.crate)
		solid(-27, 0, -33, -25.8, 1.2, -31.8, C.crate)
		solid(-21.5, 0, -32, -19.5, 1.0, -31.4, C.sandbag)
	end

	-- Containers
	local conts = {
		{ 10, -8, "x", C.contRed }, { -12, 8, "z", C.contBlue }, { 14, 14, "z", C.contGreen },
		{ -16, -14, "x", C.contYellow }, { 22, 2, "z", C.contBlue }, { -6, -26, "x", C.contRed },
		{ 44, -40, "x", C.contGreen }, { -48, 40, "z", C.contYellow }, { 48, 46, "x", C.contRed },
	}
	for _, c in conts do
		local x, z, hl, hw = c[1], c[2], 3, 1.25
		local p
		if c[3] == "x" then
			p = solid(x - hl, 0, z - hw, x + hl, 2.6, z + hw, c[4], { name = "Container" })
		else
			p = solid(x - hw, 0, z - hl, x + hw, 2.6, z + hl, c[4], { name = "Container" })
		end
		p.Material = Enum.Material.CorrodedMetal
	end
	solid(44 - 3, 2.6, -40 - 1.25, 44 + 3, 5.2, -40 + 1.25, C.contBlue, { name = "Container" }).Material = Enum.Material.CorrodedMetal

	-- Caisses
	local crates = {
		{ 4, 6 }, { -5, -6 }, { 6, -16 }, { -20, 2 }, { 20, -10 }, { -8, 18 }, { 28, 12 }, { -26, -14 },
		{ 12, 40 }, { -20, 44 }, { 48, -10 }, { -50, 22 }, { 24, 46 }, { -38, 48 }, { 2, -50 }, { 52, 22 },
	}
	for _, c in crates do
		local x, z = c[1], c[2]
		solid(x - 0.6, 0, z - 0.6, x + 0.6, 1.2, z + 0.6, C.crate, { name = "Crate" }).Material = Enum.Material.WoodPlanks
		if rng() < 0.4 then
			solid(x + 0.6, 0, z - 0.6, x + 1.8, 1.2, z + 0.6, C.crate, { name = "Crate" }).Material = Enum.Material.WoodPlanks
		end
		if rng() < 0.3 then
			solid(x - 0.6, 1.2, z - 0.6, x + 0.6, 2.4, z + 0.6, C.crate, { name = "Crate" }).Material = Enum.Material.WoodPlanks
		end
	end
	-- Murets de sacs de sable
	local lows = {
		{ 0, -10, "x" }, { -10, 0, "z" }, { 10, 0, "z" }, { 0, 12, "x" }, { -26, 6, "x" }, { 24, -34, "z" },
		{ -8, -40, "x" }, { 40, 18, "x" }, { -36, 34, "z" }, { 16, 26, "x" }, { -52, -30, "z" }, { 52, -26, "x" },
	}
	for _, l in lows do
		local x, z = l[1], l[2]
		local p
		if l[3] == "x" then
			p = solid(x - 2, 0, z - 0.3, x + 2, 1.0, z + 0.3, C.sandbag, { name = "Sandbags" })
		else
			p = solid(x - 0.3, 0, z - 2, x + 0.3, 1.0, z + 2, C.sandbag, { name = "Sandbags" })
		end
		p.Material = Enum.Material.Fabric
	end

	-- Rochers
	local rocks = {
		{ -6, 2, 1.6 }, { 7, -3, 1.3 }, { -28, -2, 2.2 }, { 28, 20, 2 }, { -14, -32, 1.8 }, { 12, -30, 2.4 }, { 42, -4, 2 },
		{ -40, 10, 1.7 }, { -18, 30, 2 }, { 6, 48, 2.2 }, { 54, 8, 2.5 }, { -54, -46, 2.8 }, { 30, 52, 1.8 }, { -30, -52, 2 },
	}
	for _, r in rocks do
		local x, z, rad = r[1], r[2], r[3]
		part({
			Name = "Rock",
			Size = Vector3.new(rad * 1.9, rad * 1.05, rad * 1.6) * S,
			CFrame = CFrame.new(x * S, rad * 0.5 * S, z * S) * CFrame.Angles(0, rng() * 6, 0) * CFrame.Angles(rng() * 0.3, 0, rng() * 0.3),
			Color = if rng() < 0.5 then C.rock else C.rock2,
			Material = Enum.Material.Slate,
		})
	end

	-- Arbres (tronc + feuillage en boules)
	local trees = {
		{ -20, -22 }, { -14, 24 }, { 20, 20 }, { 26, -2 }, { -46, 30 }, { -52, 10 }, { 50, -30 }, { 40, 40 }, { -8, 52 },
		{ 12, -54 }, { -24, 52 }, { 54, 34 }, { -54, -20 }, { 34, -48 }, { -6, -50 }, { 8, 28 }, { -30, 36 }, { 46, 8 },
	}
	for _, t in trees do
		local x, z = t[1], t[2]
		local th = 2.6 + rng() * 1.2
		part({
			Name = "Trunk",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(th * S, 0.6 * S, 0.6 * S),
			CFrame = CFrame.new(x * S, th * S / 2, z * S) * CFrame.Angles(0, 0, math.rad(90)),
			Color = C.trunk,
			Material = Enum.Material.Wood,
		})
		local lc = if rng() < 0.5 then C.leaf else C.leaf2
		for i = 0, 1 do
			local r = (2.0 - i * 0.6) * 2 * S
			part({
				Name = "Leaves",
				Shape = Enum.PartType.Ball,
				Size = Vector3.new(r, r, r),
				CFrame = CFrame.new(x * S, (th + 0.8 + i * 1.3) * S, z * S),
				Color = lc,
				Material = Enum.Material.Grass,
			})
		end
	end

	Map.buildLobby()
	Map.spawnPoints = Map.computeSpawns()
	return folder
end

-- Zone d'attente flottante au-dessus de l'arène
function Map.buildLobby()
	local y = Config.Arena.lobbyY
	local lobby = Instance.new("Folder")
	lobby.Name = "Lobby"
	lobby.Parent = Workspace
	local function lp(props)
		props.Parent = lobby
		return part(props)
	end
	lp({ Name = "LobbyFloor", Size = Vector3.new(90, 2, 90), CFrame = CFrame.new(0, y - 1, 0), Color = Color3.fromRGB(70, 76, 90), Material = Enum.Material.Slate })
	for _, w in { { 0, 45 }, { 0, -45 }, { 45, 0 }, { -45, 0 } } do
		local sx = if w[1] == 0 then 92 else 2
		local sz = if w[1] == 0 then 2 else 92
		lp({
			Name = "LobbyWall",
			Size = Vector3.new(sx, 14, sz),
			CFrame = CFrame.new(w[1], y + 6, w[2]),
			Transparency = 0.6,
			Color = Color3.fromRGB(120, 200, 255),
			Material = Enum.Material.Glass,
		})
	end
	-- Petits obstacles pour s'amuser en attendant
	for i = 1, 6 do
		local a = i / 6 * math.pi * 2
		lp({ Name = "LobbyBlock", Size = Vector3.new(6, 3 + i, 6), CFrame = CFrame.new(math.cos(a) * 26, y + (3 + i) / 2, math.sin(a) * 26), Color = Color3.fromHSV(i / 6, 0.5, 0.9), Material = Enum.Material.Neon })
	end
	local sign = lp({ Name = "LobbySign", Size = Vector3.new(30, 8, 1), CFrame = CFrame.new(0, y + 10, -40), Color = Color3.fromRGB(30, 34, 44) })
	local gui = Instance.new("SurfaceGui")
	gui.Face = Enum.NormalId.Back
	gui.Parent = sign
	local label = Instance.new("TextLabel")
	label.Size = UDim2.fromScale(1, 1)
	label.BackgroundTransparency = 1
	label.Text = "ARÈNE — zone d'attente"
	label.TextScaled = true
	label.Font = Enum.Font.GothamBlack
	label.TextColor3 = Color3.new(1, 1, 1)
	label.Parent = gui
	Map.lobbyFolder = lobby
end

function Map.lobbySpawn(): CFrame
	local a = math.random() * math.pi * 2
	local r = math.random() * 18
	return CFrame.new(math.cos(a) * r, Config.Arena.lobbyY + 4, math.sin(a) * r)
end

-- Points d'apparition : sol libre, à l'air libre
function Map.computeSpawns()
	local pts = {}
	local params = RaycastParams.new()
	params.FilterType = Enum.RaycastFilterType.Include
	params.FilterDescendantsInstances = { folder }
	local half = Config.Arena.half - 12
	for x = -half, half, 18 do
		for z = -half, half, 18 do
			local origin = Vector3.new(x, 150, z)
			local hit = Workspace:Raycast(origin, Vector3.new(0, -200, 0), params)
			if hit and hit.Instance.Name == "Ground" then
				-- assez d'espace autour
				local ok = true
				for _, d in { Vector3.new(4, 0, 0), Vector3.new(-4, 0, 0), Vector3.new(0, 0, 4), Vector3.new(0, 0, -4) } do
					local h2 = Workspace:Raycast(origin + d, Vector3.new(0, -200, 0), params)
					if not h2 or h2.Instance.Name ~= "Ground" then
						ok = false
					end
				end
				if ok then
					table.insert(pts, Vector3.new(x, 0, z))
				end
			end
		end
	end
	return pts
end

-- Points de ramassage (mètres -> studs). y = hauteur du sol de l'étage
local PICKUPS = {
	{ 0, 0, 0, "rocket" }, { 0, 3 * 3.6, 32, "sniper" }, { -35, 3.6, -30, "sniper" },
	{ -32, 0, 20, "smg" }, { 32, 0, -22, "smg" }, { -27, 0, -36, "ar" }, { 36, 3.6, 30, "ar" },
	{ 14, 0, -20, "shotgun" }, { -44, 3.6, -6, "shotgun" }, { 18, 0, 8, "ar" }, { -14, 0, -4, "smg" }, { 0, 3.6, 32, "shotgun" },
	{ -30, 3.6, 20, "medkit" }, { 30, 3.6, -22, "medkit" }, { -22, 0, -30, "medkit" }, { 44, 0, 20, "medkit" }, { -40, 0, 40, "medkit" }, { 20, 0, -46, "medkit" },
	{ 0, 2 * 3.6, 32, "shield" }, { -44, 7.2, -6, "shield" }, { 44, 0, -36, "shield" }, { -6, 0, 10, "shield" },
	{ -34, 0, 22, "ammo" }, { 34, 0, -20, "ammo" }, { 6, 0, -8, "ammo" }, { -24, 0, -40, "ammo" }, { 38, 0, 32, "ammo" }, { -10, 0, 40, "ammo" }, { 50, 0, 0, "ammo" },
}
function Map.pickupSpots()
	local res = {}
	for _, p in PICKUPS do
		table.insert(res, { pos = Vector3.new(p[1], p[2], p[3]) * S, kind = p[4] })
	end
	return res
end

return Map
