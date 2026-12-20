-- Sauvegarde des joueurs (pièces, achats, équipement) via DataStoreService
local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local RunService = game:GetService("RunService")

local Data = {}

local STORE_NAME = "AreneJoueurs_v1"
local MAX_RECEIPTS = 100

local store: DataStore? = nil
do
	local ok, res = pcall(function()
		return DataStoreService:GetDataStore(STORE_NAME)
	end)
	if ok then
		store = res
	else
		warn("[Data] DataStore indisponible (active « Enable Studio Access to API Services » pour tester) :", res)
	end
end

local sessions: { [Player]: any } = {}
local loaded: { [Player]: boolean } = {}
local onChanged: ((Player) -> ())? = nil

local function defaults()
	return {
		coins = 0,
		owned = { pistol = true },
		loadout = "pistol",
		skins = { default = true },
		skin = "default",
		receipts = {}, -- [PurchaseId] = true
		receiptOrder = {},
		stats = { kills = 0, deaths = 0, wins = 0 },
	}
end

local function reconcile(d)
	local base = defaults()
	if type(d) ~= "table" then
		return base
	end
	for k, v in base do
		if d[k] == nil then
			d[k] = v
		end
	end
	for k, v in base.stats do
		if d.stats[k] == nil then
			d.stats[k] = v
		end
	end
	return d
end

local function key(player: Player)
	return "u_" .. player.UserId
end

local function retry<T>(fn: () -> T): (boolean, T | string)
	local ok, res
	for attempt = 1, 3 do
		ok, res = pcall(fn)
		if ok then
			return true, res
		end
		task.wait(attempt)
	end
	return false, res
end

function Data.load(player: Player)
	local d = nil
	if store then
		local ok, res = retry(function()
			return (store :: DataStore):GetAsync(key(player))
		end)
		if ok then
			d = res
		else
			warn("[Data] Chargement impossible pour", player.Name, res)
			player:SetAttribute("DataError", true)
		end
	end
	if not player.Parent then
		return nil
	end
	sessions[player] = reconcile(d)
	loaded[player] = true
	return sessions[player]
end

function Data.get(player: Player)
	return sessions[player]
end

-- Attend que les données d'un joueur soient chargées (utile pour ProcessReceipt)
function Data.waitFor(player: Player, timeout: number?)
	local t0 = os.clock()
	while not loaded[player] and player.Parent and os.clock() - t0 < (timeout or 15) do
		task.wait(0.2)
	end
	return sessions[player]
end

function Data.setChangedCallback(cb: (Player) -> ())
	onChanged = cb
end

function Data.changed(player: Player)
	if onChanged then
		onChanged(player)
	end
end

-- Sauvegarde immédiate. Retourne true si la donnée est bien enregistrée.
function Data.save(player: Player): boolean
	local d = sessions[player]
	if not d then
		return false
	end
	if not store then
		-- en Studio sans accès API on fait comme si c'était sauvegardé, en ligne non
		return RunService:IsStudio()
	end
	if player:GetAttribute("DataError") then
		-- ne pas écraser une sauvegarde existante qu'on n'a pas pu lire
		return false
	end
	local ok, err = retry(function()
		return (store :: DataStore):UpdateAsync(key(player), function()
			return d
		end)
	end)
	if not ok then
		warn("[Data] Sauvegarde impossible pour", player.Name, err)
	end
	return ok
end

function Data.isVip(player: Player): boolean
	return player:GetAttribute("VIP") == true
end

-- Pièces gagnées en jouant (x2 pour les VIP)
function Data.earn(player: Player, amount: number)
	local d = sessions[player]
	if not d or amount <= 0 then
		return 0
	end
	if Data.isVip(player) then
		amount *= 2
	end
	d.coins += amount
	Data.changed(player)
	return amount
end

function Data.hasReceipt(player: Player, purchaseId: string): boolean
	local d = sessions[player]
	return d ~= nil and d.receipts[purchaseId] == true
end

function Data.addReceipt(player: Player, purchaseId: string)
	local d = sessions[player]
	d.receipts[purchaseId] = true
	table.insert(d.receiptOrder, purchaseId)
	while #d.receiptOrder > MAX_RECEIPTS do
		local old = table.remove(d.receiptOrder, 1)
		d.receipts[old] = nil
	end
end

function Data.removeReceipt(player: Player, purchaseId: string)
	local d = sessions[player]
	if not d then
		return
	end
	d.receipts[purchaseId] = nil
	local i = table.find(d.receiptOrder, purchaseId)
	if i then
		table.remove(d.receiptOrder, i)
	end
end

function Data.release(player: Player)
	Data.save(player)
	sessions[player] = nil
	loaded[player] = nil
end

function Data.start()
	-- sauvegarde automatique
	task.spawn(function()
		while true do
			task.wait(120)
			for player in sessions do
				task.spawn(Data.save, player)
			end
		end
	end)
	game:BindToClose(function()
		local pending = 0
		for player in sessions do
			pending += 1
			task.spawn(function()
				Data.save(player)
				pending -= 1
			end)
		end
		local t0 = os.clock()
		while pending > 0 and os.clock() - t0 < 25 do
			task.wait(0.1)
		end
	end)
	Players.PlayerRemoving:Connect(Data.release)
end

return Data
