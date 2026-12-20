-- Point d'entrée serveur
local Players = game:GetService("Players")

Players.CharacterAutoLoads = false

local Map = require(script.Map)
local Data = require(script.Data)
local Combat = require(script.Combat)
local Pickups = require(script.Pickups)
local Shop = require(script.Shop)
local Rounds = require(script.Rounds)

Map.build()
Combat.start()
Pickups.start(Combat, Map.pickupSpots())
Data.start()
Shop.start()
Shop.onSkinChanged = Rounds.refreshLook
Rounds.start({ Map = Map, Combat = Combat, Pickups = Pickups, Data = Data, Shop = Shop })

local function onPlayerAdded(player: Player)
	player.DevEnableMouseLock = false
	player.CameraMaxZoomDistance = 14
	player.CameraMinZoomDistance = 6

	local ls = Instance.new("Folder")
	ls.Name = "leaderstats"
	for _, name in { "Élim.", "Morts", "Pièces" } do
		local v = Instance.new("IntValue")
		v.Name = name
		v.Parent = ls
	end
	ls.Parent = player

	player.CharacterAdded:Connect(function(char)
		Combat.setupCharacter(player, char)
	end)

	Data.load(player)
	if not player.Parent then
		return
	end
	Shop.checkVip(player)
	Shop.push(player)
	if player:GetAttribute("DataError") then
		player:SetAttribute("Notice", "Sauvegarde indisponible : tes pièces de cette session ne seront pas enregistrées.")
	end
	Rounds.onPlayerJoined(player)
end

Players.PlayerAdded:Connect(onPlayerAdded)
for _, p in Players:GetPlayers() do
	task.spawn(onPlayerAdded, p)
end
