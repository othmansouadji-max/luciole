-- Boutique : achats en Robux (packs de pièces, pass VIP) et achats en pièces
local Players = game:GetService("Players")
local MarketplaceService = game:GetService("MarketplaceService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Config = require(Shared:WaitForChild("Config"))
local Remotes = require(Shared:WaitForChild("Remotes"))
local Data = require(script.Parent:WaitForChild("Data"))

local Shop = {}
Shop.onSkinChanged = function(_player: Player) end

-- Ce que le client a besoin de voir
function Shop.publicProfile(player: Player)
	local d = Data.get(player)
	if not d then
		return nil
	end
	return {
		coins = d.coins,
		owned = d.owned,
		loadout = d.loadout,
		skins = d.skins,
		skin = d.skin,
		vip = Data.isVip(player),
		stats = d.stats,
		dataError = player:GetAttribute("DataError") == true,
	}
end

function Shop.push(player: Player)
	local d = Data.get(player)
	if not d then
		return
	end
	local ls = player:FindFirstChild("leaderstats")
	local coins = ls and ls:FindFirstChild("Pièces")
	if coins then
		(coins :: IntValue).Value = d.coins
	end
	Remotes.Profile:FireClient(player, Shop.publicProfile(player))
end

local function ownsSkin(player: Player, d, skin): boolean
	return d.skins[skin.id] == true or (skin.vipFree == true and Data.isVip(player)) or skin.price == 0
end

local function handleShop(player: Player, action: any, id: any)
	local d = Data.get(player)
	if not d or typeof(action) ~= "string" then
		return false, "Données non chargées"
	end
	if action == "get" then
		return true, Shop.publicProfile(player)
	end
	if typeof(id) ~= "string" then
		return false, "Article inconnu"
	end
	if action == "buyWeapon" then
		local item = Config.getShopWeapon(id)
		if not item then
			return false, "Article inconnu"
		end
		if d.owned[id] then
			return false, "Déjà possédé"
		end
		if d.coins < item.price then
			return false, "Pas assez de pièces"
		end
		d.coins -= item.price
		d.owned[id] = true
		d.loadout = id
		task.spawn(Data.save, player)
		Shop.push(player)
		return true, Shop.publicProfile(player)
	elseif action == "equipWeapon" then
		if id ~= "pistol" and not d.owned[id] then
			return false, "Non possédé"
		end
		d.loadout = id
		Shop.push(player)
		return true, Shop.publicProfile(player)
	elseif action == "buySkin" then
		local skin = Config.getSkin(id)
		if not skin then
			return false, "Article inconnu"
		end
		if ownsSkin(player, d, skin) then
			return false, "Déjà possédé"
		end
		if d.coins < skin.price then
			return false, "Pas assez de pièces"
		end
		d.coins -= skin.price
		d.skins[id] = true
		d.skin = id
		task.spawn(Data.save, player)
		Shop.push(player)
		Shop.onSkinChanged(player)
		return true, Shop.publicProfile(player)
	elseif action == "equipSkin" then
		local skin = Config.getSkin(id)
		if not skin or not ownsSkin(player, d, skin) then
			return false, "Non possédé"
		end
		d.skin = id
		Shop.push(player)
		Shop.onSkinChanged(player)
		return true, Shop.publicProfile(player)
	end
	return false, "Action inconnue"
end

-- Achats en Robux : doit être idempotent (Roblox peut rappeler plusieurs fois)
local function processReceipt(receipt)
	local player = Players:GetPlayerByUserId(receipt.PlayerId)
	if not player then
		return Enum.ProductPurchaseDecision.NotProcessedYet
	end
	local d = Data.waitFor(player, 20)
	if not d or player:GetAttribute("DataError") then
		return Enum.ProductPurchaseDecision.NotProcessedYet
	end
	local purchaseId = tostring(receipt.PurchaseId)
	if Data.hasReceipt(player, purchaseId) then
		return Enum.ProductPurchaseDecision.PurchaseGranted
	end
	local product = Config.getProductById(receipt.ProductId)
	if not product then
		warn("[Shop] Produit inconnu :", receipt.ProductId)
		return Enum.ProductPurchaseDecision.NotProcessedYet
	end
	d.coins += product.coins
	Data.addReceipt(player, purchaseId)
	if not Data.save(player) then
		-- annulation : Roblox réessaiera plus tard
		d.coins -= product.coins
		Data.removeReceipt(player, purchaseId)
		return Enum.ProductPurchaseDecision.NotProcessedYet
	end
	Shop.push(player)
	Remotes.Notify:FireClient(player, "+" .. product.coins .. " pièces ! Merci 💛", "coins")
	return Enum.ProductPurchaseDecision.PurchaseGranted
end

local function setVip(player: Player, vip: boolean)
	player:SetAttribute("VIP", vip)
	Shop.push(player)
end

function Shop.checkVip(player: Player)
	if Config.VipPassId == 0 then
		return
	end
	local ok, owns = pcall(function()
		return MarketplaceService:UserOwnsGamePassAsync(player.UserId, Config.VipPassId)
	end)
	if ok and owns then
		setVip(player, true)
	end
end

function Shop.start()
	MarketplaceService.ProcessReceipt = processReceipt
	Remotes.Shop.OnServerInvoke = handleShop
	MarketplaceService.PromptGamePassPurchaseFinished:Connect(function(player, passId, purchased)
		if purchased and passId == Config.VipPassId and Config.VipPassId ~= 0 then
			setVip(player, true)
			Remotes.Notify:FireClient(player, "Tu es VIP ! Pièces x2 👑", "coins")
			Shop.onSkinChanged(player)
		end
	end)
	Data.setChangedCallback(Shop.push)
end

return Shop
