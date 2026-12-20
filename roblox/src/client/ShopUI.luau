-- Boutique : armes de départ, skins, pièces en Robux, pass VIP
local MarketplaceService = game:GetService("MarketplaceService")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Config = require(Shared:WaitForChild("Config"))
local Remotes = require(Shared:WaitForChild("Remotes"))
local Effects = require(script.Parent:WaitForChild("Effects"))

local player = Players.LocalPlayer
local ShopUI = {
	open = false,
	profile = nil :: any,
}
ShopUI.onProfile = function(_profile) end
ShopUI.onToggle = function(_open: boolean) end

local FONT = Enum.Font.GothamBold
local WHITE = Color3.new(1, 1, 1)
local DARK = Color3.fromRGB(22, 24, 32)
local GOLD = Color3.fromRGB(240, 180, 40)

local gui: ScreenGui
local panel: Frame
local list: ScrollingFrame
local coinsLabel: TextLabel
local statusLabel: TextLabel
local tab = "weapons"
local tabButtons: { [string]: TextButton } = {}
local robuxPrices: { [number]: number } = {}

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

local function corner(p: Instance, r: number?)
	new("UICorner", { CornerRadius = UDim.new(0, r or 8), Parent = p })
end

local function setStatus(text: string, bad: boolean?)
	statusLabel.Text = text
	statusLabel.TextColor3 = if bad then Color3.fromRGB(255, 110, 100) else Color3.fromRGB(150, 230, 150)
end

local function request(action: string, id: string)
	local ok, a, b = pcall(function()
		return Remotes.Shop:InvokeServer(action, id)
	end)
	if not ok then
		setStatus("Erreur de connexion", true)
		return
	end
	if a then
		ShopUI.profile = b
		ShopUI.onProfile(b)
		setStatus("C'est fait !")
		Effects.sound("pickup")
		ShopUI.refresh()
	else
		setStatus(tostring(b), true)
		Effects.sound("empty")
	end
end

local function card(order: number, title: string, desc: string, color: Color3, buttonText: string, enabled: boolean, onClick: (() -> ())?)
	local f = new("Frame", { Size = UDim2.fromOffset(180, 150), BackgroundColor3 = Color3.fromRGB(40, 44, 58), LayoutOrder = order, Parent = list })
	corner(f, 10)
	new("Frame", { Position = UDim2.fromOffset(10, 10), Size = UDim2.new(1, -20, 0, 34), BackgroundColor3 = color, Parent = f })
	new("TextLabel", {
		Position = UDim2.fromOffset(8, 50),
		Size = UDim2.new(1, -16, 0, 22),
		BackgroundTransparency = 1,
		Font = FONT,
		TextSize = 16,
		TextColor3 = WHITE,
		TextScaled = true,
		Text = title,
		Parent = f,
	})
	new("TextLabel", {
		Position = UDim2.fromOffset(8, 72),
		Size = UDim2.new(1, -16, 0, 30),
		BackgroundTransparency = 1,
		Font = Enum.Font.Gotham,
		TextSize = 13,
		TextWrapped = true,
		TextColor3 = Color3.fromRGB(200, 205, 215),
		Text = desc,
		Parent = f,
	})
	local b = new("TextButton", {
		Position = UDim2.new(0, 10, 1, -40),
		Size = UDim2.new(1, -20, 0, 30),
		BackgroundColor3 = if enabled then GOLD else Color3.fromRGB(70, 74, 88),
		Font = Enum.Font.GothamBlack,
		TextSize = 15,
		TextColor3 = if enabled then DARK else Color3.fromRGB(170, 170, 180),
		Text = buttonText,
		AutoButtonColor = enabled,
		Parent = f,
	})
	corner(b, 6)
	if enabled and onClick then
		b.MouseButton1Click:Connect(onClick)
	end
end

local function clearList()
	for _, c in list:GetChildren() do
		if c:IsA("Frame") then
			c:Destroy()
		end
	end
end

local function robuxPrice(id: number, fallback: number, infoType: EnumItem): number
	if id == 0 then
		return fallback
	end
	if robuxPrices[id] then
		return robuxPrices[id]
	end
	task.spawn(function()
		local ok, info = pcall(function()
			return MarketplaceService:GetProductInfo(id, infoType)
		end)
		if ok and info and info.PriceInRobux then
			robuxPrices[id] = info.PriceInRobux
			if ShopUI.open and tab == "robux" then
				ShopUI.refresh()
			end
		end
	end)
	return fallback
end

function ShopUI.refresh()
	if not panel then
		return
	end
	local p = ShopUI.profile
	coinsLabel.Text = "🪙 " .. (if p then tostring(p.coins) else "…") .. (if p and p.vip then "   👑 VIP" else "")
	for k, b in tabButtons do
		b.BackgroundColor3 = if k == tab then GOLD else Color3.fromRGB(46, 52, 66)
		b.TextColor3 = if k == tab then DARK else WHITE
	end
	clearList()
	if not p then
		return
	end
	if tab == "weapons" then
		local pistolEquipped = p.loadout == "pistol"
		card(0, "Pistolet seul", "Toujours sur toi. Aucune arme de départ en plus.", Config.Weapons.pistol.color, if pistolEquipped then "ÉQUIPÉ" else "ÉQUIPER", not pistolEquipped, function()
			request("equipWeapon", "pistol")
		end)
		for i, item in Config.ShopWeapons do
			local w = Config.Weapons[item.id]
			local owned = p.owned[item.id] == true
			local equipped = p.loadout == item.id
			local text, enabled, action
			if equipped then
				text, enabled = "ÉQUIPÉ", false
			elseif owned then
				text, enabled, action = "ÉQUIPER", true, "equipWeapon"
			else
				text, enabled, action = "🪙 " .. item.price, p.coins >= item.price, "buyWeapon"
			end
			card(i, w.name, "Arme de départ à chaque apparition (+ le pistolet).", w.color, text, enabled, function()
				request(action, item.id)
			end)
		end
	elseif tab == "skins" then
		for i, s in Config.Skins do
			local owned = s.price == 0 or p.skins[s.id] == true or (s.vipFree and p.vip)
			local equipped = p.skin == s.id
			local text, enabled, action
			if equipped then
				text, enabled = "PORTÉ", false
			elseif owned then
				text, enabled, action = "PORTER", true, "equipSkin"
			else
				text, enabled, action = "🪙 " .. s.price, p.coins >= s.price, "buySkin"
			end
			local desc = if s.id == "default" then "Ton avatar Roblox." elseif s.vipFree then "Gratuit pour les VIP." else "Tenue de combat."
			card(i, s.name, desc, s.torso or Color3.fromRGB(120, 120, 130), text, enabled, function()
				request(action, s.id)
			end)
		end
	elseif tab == "robux" then
		local vipReady = Config.VipPassId ~= 0
		local vipPrice = robuxPrice(Config.VipPassId, 199, Enum.InfoType.GamePass)
		local vipText = if p.vip then "POSSÉDÉ" elseif vipReady then "R$ " .. vipPrice else "BIENTÔT"
		card(0, "👑 Pass VIP", "Pièces x2, nom doré, skin Or massif offert.", GOLD, vipText, vipReady and not p.vip, function()
			MarketplaceService:PromptGamePassPurchase(player, Config.VipPassId)
		end)
		for i, prod in Config.Products do
			local ready = prod.id ~= 0
			local price = robuxPrice(prod.id, prod.robux, Enum.InfoType.Product)
			card(i, prod.name, "+" .. prod.coins .. " pièces", Color3.fromRGB(230, 196, 64), if ready then "R$ " .. price else "BIENTÔT", ready, function()
				MarketplaceService:PromptProductPurchase(player, prod.id)
			end)
		end
	end
end

local function build()
	gui = new("ScreenGui", {
		Name = "AreneShop",
		ResetOnSpawn = false,
		IgnoreGuiInset = true,
		DisplayOrder = 10,
		Enabled = false,
		Parent = player:WaitForChild("PlayerGui"),
	})
	new("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = Color3.new(0, 0, 0), BackgroundTransparency = 0.5, Parent = gui })
	panel = new("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		Size = UDim2.fromOffset(640, 470),
		BackgroundColor3 = DARK,
		Parent = gui,
	})
	corner(panel, 14)
	new("UISizeConstraint", { MaxSize = Vector2.new(640, 470), Parent = panel })
	new("TextLabel", {
		Position = UDim2.fromOffset(20, 12),
		Size = UDim2.fromOffset(300, 34),
		BackgroundTransparency = 1,
		Font = Enum.Font.GothamBlack,
		TextSize = 26,
		TextColor3 = WHITE,
		TextXAlignment = Enum.TextXAlignment.Left,
		Text = "BOUTIQUE",
		Parent = panel,
	})
	coinsLabel = new("TextLabel", {
		Position = UDim2.new(1, -300, 0, 14),
		Size = UDim2.fromOffset(230, 30),
		BackgroundTransparency = 1,
		Font = FONT,
		TextSize = 20,
		TextColor3 = GOLD,
		TextXAlignment = Enum.TextXAlignment.Right,
		Text = "",
		Parent = panel,
	})
	local close = new("TextButton", {
		Position = UDim2.new(1, -54, 0, 12),
		Size = UDim2.fromOffset(40, 34),
		BackgroundColor3 = Color3.fromRGB(180, 60, 60),
		Font = Enum.Font.GothamBlack,
		TextSize = 18,
		TextColor3 = WHITE,
		Text = "X",
		Parent = panel,
	})
	corner(close, 6)
	close.MouseButton1Click:Connect(function()
		ShopUI.toggle(false)
	end)
	local tabsRow = new("Frame", { Position = UDim2.fromOffset(20, 56), Size = UDim2.new(1, -40, 0, 34), BackgroundTransparency = 1, Parent = panel })
	new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), Parent = tabsRow })
	for _, t in { { "weapons", "Armes" }, { "skins", "Skins" }, { "robux", "Robux" } } do
		local b = new("TextButton", { Size = UDim2.fromOffset(130, 34), Font = FONT, TextSize = 16, Text = t[2], Parent = tabsRow })
		corner(b, 6)
		b.MouseButton1Click:Connect(function()
			tab = t[1]
			setStatus("")
			ShopUI.refresh()
		end)
		tabButtons[t[1]] = b
	end
	list = new("ScrollingFrame", {
		Position = UDim2.fromOffset(20, 100),
		Size = UDim2.new(1, -40, 1, -140),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		ScrollBarThickness = 6,
		CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y,
		Parent = panel,
	})
	new("UIGridLayout", { CellSize = UDim2.fromOffset(188, 150), CellPadding = UDim2.fromOffset(10, 10), SortOrder = Enum.SortOrder.LayoutOrder, Parent = list })
	statusLabel = new("TextLabel", {
		Position = UDim2.new(0, 20, 1, -34),
		Size = UDim2.new(1, -40, 0, 24),
		BackgroundTransparency = 1,
		Font = FONT,
		TextSize = 15,
		TextColor3 = WHITE,
		Text = "",
		Parent = panel,
	})
end

function ShopUI.toggle(force: boolean?)
	local open = if force ~= nil then force else not ShopUI.open
	ShopUI.open = open
	gui.Enabled = open
	if open then
		setStatus("")
		ShopUI.refresh()
	end
	ShopUI.onToggle(open)
end

function ShopUI.start()
	build()
	Remotes.Profile.OnClientEvent:Connect(function(p)
		ShopUI.profile = p
		ShopUI.onProfile(p)
		if ShopUI.open then
			ShopUI.refresh()
		end
	end)
	task.spawn(function()
		local ok, a, b = pcall(function()
			return Remotes.Shop:InvokeServer("get", "")
		end)
		if ok and a and b then
			ShopUI.profile = b
			ShopUI.onProfile(b)
		end
	end)
end

return ShopUI
