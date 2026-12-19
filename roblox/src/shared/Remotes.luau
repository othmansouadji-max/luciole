-- Événements réseau partagés. Le serveur les crée, le client les attend.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")

local EVENTS = {
	"Fire", -- C→S : tir (arme, origine, impacts)
	"Reload", -- C→S
	"Equip", -- C→S : arme
	"Vote", -- C→S : mode
	"Effect", -- S→C : effets visuels (traçantes, explosions)
	"HitMarker", -- S→C : (tête, kill)
	"Damaged", -- S→C : (position de l'attaquant)
	"Knockback", -- S→C : vitesse à appliquer
	"KillFeed", -- S→C
	"Notify", -- S→C : (texte, type)
	"Profile", -- S→C : données de boutique
}
local FUNCTIONS = {
	"Shop", -- C→S : achat / équipement avec des pièces
}

local Remotes = {}

local folder: Instance
if RunService:IsServer() then
	folder = ReplicatedStorage:FindFirstChild("Remotes") or Instance.new("Folder")
	folder.Name = "Remotes"
	for _, n in EVENTS do
		if not folder:FindFirstChild(n) then
			local e = Instance.new("RemoteEvent")
			e.Name = n
			e.Parent = folder
		end
	end
	for _, n in FUNCTIONS do
		if not folder:FindFirstChild(n) then
			local f = Instance.new("RemoteFunction")
			f.Name = n
			f.Parent = folder
		end
	end
	folder.Parent = ReplicatedStorage
else
	folder = ReplicatedStorage:WaitForChild("Remotes")
end

for _, n in EVENTS do
	Remotes[n] = folder:WaitForChild(n) :: RemoteEvent
end
for _, n in FUNCTIONS do
	Remotes[n] = folder:WaitForChild(n) :: RemoteFunction
end

-- État global de la partie, répliqué via des attributs
if RunService:IsServer() then
	local state = ReplicatedStorage:FindFirstChild("GameState") or Instance.new("Configuration")
	state.Name = "GameState"
	state.Parent = ReplicatedStorage
	Remotes.State = state
else
	Remotes.State = ReplicatedStorage:WaitForChild("GameState")
end

return Remotes
