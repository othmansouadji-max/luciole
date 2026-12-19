-- Interface en jeu : viseur, vie, bouclier, munitions, armes, infos de manche, vote, fil des éliminations
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")
local Workspace = game:GetService("Workspace")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Config = require(Shared:WaitForChild("Config"))
local Remotes = require(Shared:WaitForChild("Remotes"))
local Weapons = require(script.Parent:WaitForChild("Weapons"))
local View = require(script.Parent:WaitForChild("View"))
local Effects = require(script.Parent:WaitForChild("Effects"))

local player = Players.LocalPlayer
local State = Remotes.State
local Hud = {}

local FONT = Enum.Font.GothamBold
local WHITE = Color3.new(1, 1, 1)
local DARK = Color3.fromRGB(18, 20, 26)

local gui: ScreenGui

local function new(class: string, props: { [string]: any }): any
	local o = Instance.new(class)
	for k, v in props do
		if k ~= "Parent" then
			(o :: any)[k] = v
		end
	end
	o.Parent = props.Parent
	return o
end

local function label(props: { [string]: any }): TextLabel
	props.BackgroundTransparency = props.BackgroundTransparency or 1
	props.Font = props.Font or FONT
	props.TextColor3 = props.TextColor3 or WHITE
	props.TextStrokeTransparency = props.TextStrokeTransparency or 0.5
	return new("TextLabel", props)
end

local function corner(parent: Instance, r: number?)
	new("UICorner", { CornerRadius = UDim.new(0, r or 8), Parent = parent })
end

local function fmtTime(s: number): string
	s = math.max(0, math.floor(s))
	return string.format("%d:%02d", s // 60, s % 60)
end

-- éléments
local crossLines: { Frame } = {}
local hitLines: { Frame } = {}
local hitFrame: Frame
local scope: Frame
local hpBar: Frame
local hpText: TextLabel
local shBar: Frame
local shText: TextLabel
local ammoText: TextLabel
local weaponText: TextLabel
local reloadBar: Frame
local reloadFill: Frame
local slots: { [string]: Frame } = {}
local topMode: TextLabel
local topTime: TextLabel
local topScore: TextLabel
local bigText: TextLabel
local subText: TextLabel
local votePanel: Frame
local voteButtons: { [string]: TextButton } = {}
local feed: Frame
local notifyBox: Frame
local damageFlash: Frame
local zoneText: TextLabel
local coinsText: TextLabel
local shopButton: TextButton
local spectateText: TextLabel
local lowerLeft: Frame

Hud.onShopButton = function() end

local function build()
	gui = new("ScreenGui", {
		Name = "AreneHUD",
		ResetOnSpawn = false,
		IgnoreGuiInset = true,
		ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
		Parent = player:WaitForChild("PlayerGui"),
	})

	-- dégâts : bord rouge
	damageFlash = new("Frame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.fromRGB(200, 20, 20),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		Parent = gui,
	})

	-- lunette
	scope = new("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Visible = false, Parent = gui })
	local hole = new("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		Size = UDim2.fromScale(0.8, 0.8),
		BackgroundTransparency = 1,
		Parent = scope,
	})
	new("UIAspectRatioConstraint", { AspectRatio = 1, Parent = hole })
	new("UICorner", { CornerRadius = UDim.new(0.5, 0), Parent = hole })
	new("UIStroke", { Thickness = 400, Color = Color3.new(0, 0, 0), Parent = hole })
	new("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.new(1, 0, 0, 2), BackgroundColor3 = Color3.new(0, 0, 0), BorderSizePixel = 0, Parent = hole })
	new("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.new(0, 2, 1, 0), BackgroundColor3 = Color3.new(0, 0, 0), BorderSizePixel = 0, Parent = hole })
	-- bandes noires sur les côtés (écrans larges)
	new("Frame", { AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(0.5, -200, 0, 0), Size = UDim2.new(0.5, 0, 1, 0), BackgroundColor3 = Color3.new(0, 0, 0), BorderSizePixel = 0, Parent = scope, ZIndex = 0 })
	new("Frame", { Position = UDim2.new(0.5, 200, 0, 0), Size = UDim2.new(0.5, 0, 1, 0), BackgroundColor3 = Color3.new(0, 0, 0), BorderSizePixel = 0, Parent = scope, ZIndex = 0 })

	-- viseur
	local cross = new("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(2, 2), BackgroundTransparency = 1, Parent = gui })
	for i = 1, 4 do
		local horizontal = i <= 2
		crossLines[i] = new("Frame", {
			AnchorPoint = Vector2.new(0.5, 0.5),
			Size = if horizontal then UDim2.fromOffset(9, 2) else UDim2.fromOffset(2, 9),
			BackgroundColor3 = WHITE,
			BorderSizePixel = 0,
			Parent = cross,
		})
		new("UIStroke", { Thickness = 1, Color = Color3.new(0, 0, 0), Transparency = 0.5, Parent = crossLines[i] })
	end
	new("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(2, 2), BackgroundColor3 = WHITE, BorderSizePixel = 0, Parent = cross })

	-- marqueur de touche
	hitFrame = new("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(30, 30), BackgroundTransparency = 1, Visible = false, Parent = gui })
	for i = 1, 4 do
		local a = (i - 1) * 90 + 45
		local r = math.rad(a)
		hitLines[i] = new("Frame", {
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0.5, math.cos(r) * 10, 0.5, math.sin(r) * 10),
			Size = UDim2.fromOffset(10, 2),
			Rotation = a,
			BackgroundColor3 = WHITE,
			BorderSizePixel = 0,
			Parent = hitFrame,
		})
	end

	-- en haut : mode, temps, score
	local top = new("Frame", { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 8), Size = UDim2.fromOffset(420, 78), BackgroundTransparency = 1, Parent = gui })
	topMode = label({ Size = UDim2.new(1, 0, 0, 20), TextSize = 16, Text = "", Parent = top })
	topTime = label({ Position = UDim2.fromOffset(0, 20), Size = UDim2.new(1, 0, 0, 32), TextSize = 30, Font = Enum.Font.GothamBlack, Text = "", Parent = top })
	topScore = label({ Position = UDim2.fromOffset(0, 52), Size = UDim2.new(1, 0, 0, 22), TextSize = 17, Text = "", RichText = true, Parent = top })

	-- grand message central
	bigText = label({ AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.3), Size = UDim2.fromOffset(900, 60), TextSize = 44, Font = Enum.Font.GothamBlack, Text = "", Parent = gui })
	subText = label({ AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.3, 46), Size = UDim2.fromOffset(900, 30), TextSize = 22, Text = "", Parent = gui })
	spectateText = label({ AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -150), Size = UDim2.fromOffset(700, 26), TextSize = 18, Text = "", Parent = gui })
	zoneText = label({ AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 90), Size = UDim2.fromOffset(500, 22), TextSize = 17, Text = "", Parent = gui })

	-- vote
	votePanel = new("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.62),
		Size = UDim2.fromOffset(640, 150),
		BackgroundColor3 = DARK,
		BackgroundTransparency = 0.25,
		Visible = false,
		Parent = gui,
	})
	corner(votePanel, 12)
	label({ Size = UDim2.new(1, 0, 0, 34), TextSize = 20, Text = "Vote pour le prochain mode", Parent = votePanel })
	local row = new("Frame", { Position = UDim2.fromOffset(12, 40), Size = UDim2.new(1, -24, 1, -52), BackgroundTransparency = 1, Parent = votePanel })
	new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 10), Parent = row })
	for _, k in Config.ModeOrder do
		local m = Config.Modes[k]
		local b = new("TextButton", {
			Size = UDim2.new(0.25, -8, 1, 0),
			BackgroundColor3 = Color3.fromRGB(46, 52, 66),
			Font = FONT,
			TextColor3 = WHITE,
			TextSize = 16,
			TextWrapped = true,
			Text = m.label,
			AutoButtonColor = true,
			Parent = row,
		})
		corner(b)
		b.MouseButton1Click:Connect(function()
			Remotes.Vote:FireServer(k)
			Effects.sound("pickup")
		end)
		voteButtons[k] = b
	end

	-- en bas à gauche : vie et bouclier
	lowerLeft = new("Frame", { AnchorPoint = Vector2.new(0, 1), Position = UDim2.new(0, 16, 1, -16), Size = UDim2.fromOffset(280, 64), BackgroundTransparency = 1, Parent = gui })
	local function bar(y: number, color: Color3): (Frame, TextLabel)
		local bg = new("Frame", { Position = UDim2.fromOffset(0, y), Size = UDim2.new(1, 0, 0, 26), BackgroundColor3 = DARK, BackgroundTransparency = 0.3, Parent = lowerLeft })
		corner(bg, 6)
		local fill = new("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = color, BorderSizePixel = 0, Parent = bg })
		corner(fill, 6)
		local t = label({ Size = UDim2.fromScale(1, 1), TextSize = 16, Text = "", Parent = bg })
		return fill, t
	end
	shBar, shText = bar(0, Color3.fromRGB(63, 169, 255))
	hpBar, hpText = bar(34, Color3.fromRGB(90, 200, 90))

	-- en bas à droite : munitions
	local br = new("Frame", { AnchorPoint = Vector2.new(1, 1), Position = UDim2.new(1, -16, 1, -16), Size = UDim2.fromOffset(240, 80), BackgroundTransparency = 1, Parent = gui })
	ammoText = label({ Size = UDim2.new(1, 0, 0, 44), TextSize = 40, Font = Enum.Font.GothamBlack, TextXAlignment = Enum.TextXAlignment.Right, Text = "", RichText = true, Parent = br })
	weaponText = label({ Position = UDim2.fromOffset(0, 44), Size = UDim2.new(1, 0, 0, 22), TextSize = 18, TextXAlignment = Enum.TextXAlignment.Right, Text = "", Parent = br })
	reloadBar = new("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.5, 40), Size = UDim2.fromOffset(120, 6), BackgroundColor3 = DARK, BackgroundTransparency = 0.3, Visible = false, Parent = gui })
	reloadFill = new("Frame", { Size = UDim2.fromScale(0, 1), BackgroundColor3 = WHITE, BorderSizePixel = 0, Parent = reloadBar })

	-- en bas au centre : emplacements d'armes
	local slotRow = new("Frame", { AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -14), Size = UDim2.fromOffset(6 * 74, 58), BackgroundTransparency = 1, Parent = gui })
	new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 6), HorizontalAlignment = Enum.HorizontalAlignment.Center, Parent = slotRow })
	for i, k in Config.WeaponOrder do
		local w = Config.Weapons[k]
		local f = new("Frame", { Size = UDim2.fromOffset(68, 58), BackgroundColor3 = DARK, BackgroundTransparency = 0.35, LayoutOrder = i, Parent = slotRow })
		corner(f, 6)
		new("UIStroke", { Name = "Sel", Thickness = 2, Color = Color3.fromRGB(255, 220, 90), Enabled = false, Parent = f })
		label({ Position = UDim2.fromOffset(5, 2), Size = UDim2.fromOffset(14, 14), TextSize = 12, Text = tostring(i), TextXAlignment = Enum.TextXAlignment.Left, Parent = f })
		new("Frame", { Name = "Icon", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.45), Size = UDim2.fromOffset(math.min(56, 12 + w.length * 14), 8), BackgroundColor3 = w.color, BorderSizePixel = 0, Parent = f })
		label({ Name = "Name", Position = UDim2.new(0, 0, 1, -18), Size = UDim2.new(1, 0, 0, 16), TextSize = 11, Text = w.name, TextScaled = true, Parent = f })
		slots[k] = f
	end

	-- en haut à gauche : pièces + boutique
	local tl = new("Frame", { Position = UDim2.fromOffset(16, 60), Size = UDim2.fromOffset(200, 80), BackgroundTransparency = 1, Parent = gui })
	coinsText = label({ Size = UDim2.new(1, 0, 0, 28), TextSize = 22, TextXAlignment = Enum.TextXAlignment.Left, Text = "🪙 0", Parent = tl })
	shopButton = new("TextButton", {
		Position = UDim2.fromOffset(0, 32),
		Size = UDim2.fromOffset(150, 34),
		BackgroundColor3 = Color3.fromRGB(240, 180, 40),
		Font = Enum.Font.GothamBlack,
		TextColor3 = DARK,
		TextSize = 17,
		Text = "BOUTIQUE (B)",
		Parent = tl,
	})
	corner(shopButton)
	shopButton.MouseButton1Click:Connect(function()
		Hud.onShopButton()
	end)

	-- fil des éliminations
	feed = new("Frame", { AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -16, 0, 60), Size = UDim2.fromOffset(380, 200), BackgroundTransparency = 1, Parent = gui })
	new("UIListLayout", { HorizontalAlignment = Enum.HorizontalAlignment.Right, Padding = UDim.new(0, 4), SortOrder = Enum.SortOrder.LayoutOrder, Parent = feed })

	-- notifications
	notifyBox = new("Frame", { AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -90), Size = UDim2.fromOffset(600, 120), BackgroundTransparency = 1, Parent = gui })
	new("UIListLayout", { HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Bottom, Padding = UDim.new(0, 2), SortOrder = Enum.SortOrder.LayoutOrder, Parent = notifyBox })
end

local feedOrder = 0
local function addFeed(killer: string?, victim: string, weapon: string?, headshot: boolean, kc: Color3?, vc: Color3?)
	feedOrder += 1
	local wname = if weapon and Config.Weapons[weapon] then Config.Weapons[weapon].name elseif weapon == "zone" then "zone" else "chute"
	local function col(c: Color3?): string
		c = c or WHITE
		return string.format("#%02X%02X%02X", math.floor(c.R * 255), math.floor(c.G * 255), math.floor(c.B * 255))
	end
	local text
	if killer then
		text = string.format('<font color="%s">%s</font>  [%s%s]  <font color="%s">%s</font>', col(kc), killer, wname, if headshot then " ◎" else "", col(vc), victim)
	else
		text = string.format('[%s]  <font color="%s">%s</font>', wname, col(vc), victim)
	end
	local f = label({
		Size = UDim2.fromOffset(380, 24),
		AutomaticSize = Enum.AutomaticSize.X,
		BackgroundTransparency = 0.45,
		BackgroundColor3 = DARK,
		TextSize = 15,
		RichText = true,
		Text = "  " .. text .. "  ",
		TextXAlignment = Enum.TextXAlignment.Right,
		LayoutOrder = -feedOrder,
		Parent = feed,
	})
	corner(f, 4)
	local items = {}
	for _, c in feed:GetChildren() do
		if c:IsA("TextLabel") then
			table.insert(items, c)
		end
	end
	if #items > 5 then
		table.sort(items, function(a, b)
			return a.LayoutOrder > b.LayoutOrder
		end)
		items[#items]:Destroy()
	end
	task.delay(7, function()
		if f.Parent then
			f:Destroy()
		end
	end)
end

local notifyOrder = 0
function Hud.notify(text: string, kind: string?)
	notifyOrder += 1
	local color = WHITE
	if kind == "kill" or kind == "coins" or kind == "win" then
		color = Color3.fromRGB(255, 215, 80)
	elseif kind == "death" or kind == "zone" then
		color = Color3.fromRGB(255, 110, 100)
	elseif kind == "pickup" then
		color = Color3.fromRGB(150, 230, 255)
	end
	local t = label({ Size = UDim2.new(1, 0, 0, 24), TextSize = if kind == "mode" then 18 else 20, TextColor3 = color, Text = text, TextWrapped = true, LayoutOrder = notifyOrder, Parent = notifyBox })
	if kind == "pickup" then
		Effects.sound("pickup")
	end
	task.delay(if kind == "mode" then 6 else 3, function()
		if t.Parent then
			TweenService:Create(t, TweenInfo.new(0.4), { TextTransparency = 1, TextStrokeTransparency = 1 }):Play()
			task.wait(0.45)
			t:Destroy()
		end
	end)
	local n = 0
	for _, c in notifyBox:GetChildren() do
		if c:IsA("TextLabel") then
			n += 1
		end
	end
	if n > 4 then
		local oldest, o = nil, math.huge
		for _, c in notifyBox:GetChildren() do
			if c:IsA("TextLabel") and c.LayoutOrder < o then
				oldest, o = c, c.LayoutOrder
			end
		end
		if oldest then
			oldest:Destroy()
		end
	end
end

function Hud.setCoins(coins: number, vip: boolean)
	coinsText.Text = "🪙 " .. tostring(coins) .. (if vip then "   👑 VIP" else "")
end

local hitToken = 0
local function hitmarker(head: boolean, kill: boolean)
	hitToken += 1
	local token = hitToken
	local c = if kill then Color3.fromRGB(255, 60, 60) elseif head then Color3.fromRGB(255, 215, 80) else WHITE
	for _, l in hitLines do
		l.BackgroundColor3 = c
	end
	hitFrame.Visible = true
	Effects.sound(if kill then "kill" else "hit")
	task.delay(if kill then 0.35 else 0.15, function()
		if hitToken == token then
			hitFrame.Visible = false
		end
	end)
end

local function aliveInArena(): number
	local n = 0
	for _, p in Players:GetPlayers() do
		local hum = p.Character and p.Character:FindFirstChildOfClass("Humanoid")
		if p:GetAttribute("InArena") and hum and hum.Health > 0 then
			n += 1
		end
	end
	return n
end

local function myKills(p: Player): number
	local ls = p:FindFirstChild("leaderstats")
	local v = ls and ls:FindFirstChild("Élim.") :: IntValue?
	return v and v.Value or 0
end

local function update()
	local now = Workspace:GetServerTimeNow()
	local phase = State:GetAttribute("Phase") or "waiting"
	local modeKey = State:GetAttribute("Mode") or ""
	local m = Config.Modes[modeKey]
	local endsAt = State:GetAttribute("EndsAt") or 0
	local message = State:GetAttribute("Message") or ""

	-- haut d'écran
	if phase == "waiting" then
		topMode.Text = "ÉCHAUFFEMENT"
		topTime.Text = ""
		topScore.Text = "En attente d'un autre joueur"
	elseif phase == "intermission" then
		topMode.Text = "PROCHAINE MANCHE"
		topTime.Text = fmtTime(endsAt - now)
		topScore.Text = ""
	elseif m then
		topMode.Text = string.upper(m.label)
		topTime.Text = fmtTime(endsAt - now)
		if m.teams then
			topScore.Text = string.format('<font color="#FF6B5B">Rouges %d</font>  —  <font color="#5BA8FF">%d Bleus</font>   (objectif %d)', State:GetAttribute("Score_Rouges") or 0, State:GetAttribute("Score_Bleus") or 0, m.killTarget)
		elseif m.zone then
			topScore.Text = string.format("%d en vie", aliveInArena())
		elseif m.duel then
			topScore.Text = (State:GetAttribute("Duel") or "") .. "   (premier à " .. m.killTarget .. ")"
		else
			local best, bestK = nil, -1
			for _, p in Players:GetPlayers() do
				local k = myKills(p)
				if k > bestK then
					best, bestK = p, k
				end
			end
			topScore.Text = string.format("Toi : %d / %d   ·   En tête : %s (%d)", myKills(player), m.killTarget, best and best.DisplayName or "-", bestK)
		end
	end

	-- message central
	if phase == "ended" then
		bigText.Text = message
		subText.Text = "Nouvelle manche dans " .. math.max(0, math.ceil(endsAt - now)) .. " s"
	elseif phase == "intermission" then
		bigText.Text = ""
		subText.Text = ""
	else
		local respawnAt = player:GetAttribute("RespawnAt") or 0
		if respawnAt > now then
			bigText.Text = "Éliminé"
			subText.Text = "Retour dans " .. math.ceil(respawnAt - now) .. " s"
		else
			bigText.Text = ""
			subText.Text = player:GetAttribute("Notice") or ""
		end
	end

	-- vote
	votePanel.Visible = phase == "intermission"
	if votePanel.Visible then
		for k, b in voteButtons do
			local n = State:GetAttribute("Vote_" .. k) or 0
			b.Text = Config.Modes[k].label .. "\n" .. n .. " vote" .. (if n > 1 then "s" else "")
		end
	end

	-- spectateur
	if View.isSpectating() and View.spectateTarget then
		spectateText.Text = "Tu regardes " .. View.spectateTarget.DisplayName .. "  ·  clic : suivant  ·  V : quitter"
	elseif player:GetAttribute("Spectating") and phase == "round" then
		spectateText.Text = "Appuie sur V pour regarder la partie"
	else
		spectateText.Text = ""
	end

	-- zone
	local zr = State:GetAttribute("ZoneR")
	if zr and phase == "round" then
		local char = player.Character
		local root = char and char:FindFirstChild("HumanoidRootPart") :: BasePart?
		local outside = false
		if root and player:GetAttribute("InArena") then
			local dx = root.Position.X - (State:GetAttribute("ZoneX") or 0)
			local dz = root.Position.Z - (State:GetAttribute("ZoneZ") or 0)
			outside = math.sqrt(dx * dx + dz * dz) > zr
		end
		local shrinkAt = State:GetAttribute("ZoneShrinkAt") or 0
		if outside then
			zoneText.Text = "⚠ HORS DE LA ZONE — rejoins le cercle violet !"
			zoneText.TextColor3 = Color3.fromRGB(255, 90, 90)
		elseif shrinkAt > now then
			zoneText.Text = "La zone se resserre dans " .. math.ceil(shrinkAt - now) .. " s"
			zoneText.TextColor3 = Color3.fromRGB(200, 180, 255)
		else
			zoneText.Text = ""
		end
	else
		zoneText.Text = ""
	end

	-- vie / bouclier
	local char = player.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	local hp = hum and hum.Health or 0
	local maxHp = hum and hum.MaxHealth or 100
	local sh = player:GetAttribute("Shield") or 0
	hpBar.Size = UDim2.fromScale(math.clamp(hp / maxHp, 0, 1), 1)
	hpBar.BackgroundColor3 = if hp / maxHp < 0.3 then Color3.fromRGB(220, 70, 60) else Color3.fromRGB(90, 200, 90)
	hpText.Text = math.ceil(hp) .. " PV"
	shBar.Size = UDim2.fromScale(math.clamp(sh / Config.Player.maxShield, 0, 1), 1)
	shText.Text = math.ceil(sh) .. " bouclier"

	-- munitions
	local key = player:GetAttribute("Equipped") or "pistol"
	local w = Config.Weapons[key]
	if w then
		local res = Weapons.reserve(key)
		ammoText.Text = string.format('%d <font size="22">/ %s</font>', Weapons.mag(key), if res < 0 then "∞" else tostring(res))
		weaponText.Text = w.name
	end
	local reloadEnd = player:GetAttribute("ReloadEnd") or 0
	if reloadEnd > now and w then
		reloadBar.Visible = true
		reloadFill.Size = UDim2.fromScale(1 - (reloadEnd - now) / w.reload, 1)
	else
		reloadBar.Visible = false
	end
	for k, f in slots do
		local has = Weapons.has(k)
		f.BackgroundTransparency = if has then 0.25 else 0.7;
		(f:FindFirstChild("Sel") :: UIStroke).Enabled = k == key;
		(f:FindFirstChild("Icon") :: Frame).BackgroundTransparency = if has then 0 else 0.8;
		(f:FindFirstChild("Name") :: TextLabel).TextTransparency = if has then 0 else 0.6
	end

	-- viseur
	local cam = Workspace.CurrentCamera
	local px = math.tan(Weapons.spread) / math.tan(math.rad(cam.FieldOfView / 2)) * (cam.ViewportSize.Y / 2)
	local gap = 5 + px
	crossLines[1].Position = UDim2.fromOffset(1 - gap - 4, 1)
	crossLines[2].Position = UDim2.fromOffset(1 + gap + 4, 1)
	crossLines[3].Position = UDim2.fromOffset(1, 1 - gap - 4)
	crossLines[4].Position = UDim2.fromOffset(1, 1 + gap + 4)
	local showCross = hum ~= nil and hp > 0 and not Weapons.scoped and not View.isSpectating() and phase ~= "intermission"
	for _, l in crossLines do
		l.Visible = showCross
	end
	scope.Visible = Weapons.scoped and cam.FieldOfView < 40
end

function Hud.start()
	build()
	RunService.RenderStepped:Connect(update)
	Remotes.HitMarker.OnClientEvent:Connect(hitmarker)
	Remotes.KillFeed.OnClientEvent:Connect(addFeed)
	Remotes.Notify.OnClientEvent:Connect(Hud.notify)
	Remotes.Damaged.OnClientEvent:Connect(function()
		damageFlash.BackgroundTransparency = 0.7
		TweenService:Create(damageFlash, TweenInfo.new(0.4), { BackgroundTransparency = 1 }):Play()
	end)
end

return Hud
