-- ============================================================
--  CONFIGURATION — toutes les valeurs d'équilibrage et de boutique
--  Unités : studs (1 m ≈ 3 studs), secondes.
-- ============================================================

local Config = {}

-- ⚠️ À REMPLIR après création sur le Creator Dashboard (voir README).
-- Tant qu'un identifiant vaut 0, l'article correspondant est affiché « bientôt » dans la boutique.
Config.VipPassId = 0
Config.Products = {
	{ id = 0, coins = 500, name = "Sac de pièces", robux = 49 },
	{ id = 0, coins = 1500, name = "Coffre de pièces", robux = 129 },
	{ id = 0, coins = 5000, name = "Trésor de pièces", robux = 349 },
}

-- Récompenses en pièces (doublées pour les VIP, sauf achats en Robux)
Config.Rewards = {
	kill = 10,
	headshotBonus = 5,
	roundWin = 50,
	roundPlayed = 10,
}

-- Armes. spread = demi-angle de dispersion (radians), rpm = cadence,
-- falloff = { début, fin, multiplicateur minimal } en studs.
Config.Weapons = {
	pistol = {
		slot = 1, name = "Pistolet", damage = 24, headMult = 1.8, rpm = 330, auto = false,
		mag = 12, reserve = math.huge, startReserve = math.huge, reload = 1.1,
		spread = 0.006, spreadMove = 0.025, spreadPerShot = 0.014, spreadMax = 0.06, spreadRecover = 0.15,
		recoil = 0.014, pellets = 1, range = 360, falloff = { 90, 240, 0.6 },
		zoom = 1.35, adsSpread = 0.5, color = Color3.fromRGB(48, 52, 58), length = 1.0,
		sound = "pistol",
	},
	smg = {
		slot = 2, name = "SMG", damage = 13, headMult = 1.5, rpm = 900, auto = true,
		mag = 32, reserve = 160, startReserve = 96, reload = 1.6,
		spread = 0.022, spreadMove = 0.03, spreadPerShot = 0.006, spreadMax = 0.08, spreadRecover = 0.2,
		recoil = 0.007, pellets = 1, range = 270, falloff = { 45, 135, 0.5 },
		zoom = 1.3, adsSpread = 0.6, color = Color3.fromRGB(42, 94, 140), length = 1.5,
		sound = "smg",
	},
	ar = {
		slot = 3, name = "Fusil d'assaut", damage = 23, headMult = 1.8, rpm = 620, auto = true,
		mag = 30, reserve = 150, startReserve = 90, reload = 2.0,
		spread = 0.008, spreadMove = 0.03, spreadPerShot = 0.007, spreadMax = 0.07, spreadRecover = 0.16,
		recoil = 0.009, pellets = 1, range = 450, falloff = { 135, 330, 0.65 },
		zoom = 1.6, adsSpread = 0.45, color = Color3.fromRGB(91, 74, 46), length = 2.2,
		sound = "ar",
	},
	shotgun = {
		slot = 4, name = "Fusil à pompe", damage = 13, headMult = 1.5, rpm = 70, auto = false,
		mag = 6, reserve = 30, startReserve = 18, reload = 2.4,
		spread = 0.075, spreadMove = 0.02, spreadPerShot = 0, spreadMax = 0.1, spreadRecover = 0.2,
		recoil = 0.05, pellets = 10, range = 135, falloff = { 18, 66, 0.15 },
		zoom = 1.2, adsSpread = 0.8, color = Color3.fromRGB(107, 59, 31), length = 2.1,
		sound = "shotgun",
	},
	sniper = {
		slot = 5, name = "Sniper", damage = 95, headMult = 2.0, rpm = 42, auto = false,
		mag = 5, reserve = 25, startReserve = 10, reload = 2.7,
		spread = 0.06, spreadMove = 0.06, spreadPerShot = 0, spreadMax = 0.12, spreadRecover = 0.2,
		recoil = 0.06, pellets = 1, range = 1200, falloff = { 1200, 1201, 1 },
		zoom = 5.0, adsSpread = 0.004, scope = true, color = Color3.fromRGB(31, 58, 36), length = 3.0,
		sound = "sniper",
	},
	rocket = {
		slot = 6, name = "Lance-roquettes", damage = 115, headMult = 1, rpm = 55, auto = false,
		mag = 1, reserve = 8, startReserve = 4, reload = 2.3,
		spread = 0.004, spreadMove = 0.01, spreadPerShot = 0, spreadMax = 0.02, spreadRecover = 0.2,
		recoil = 0.06, pellets = 1, range = 600, falloff = { 9999, 10000, 1 },
		projectile = { speed = 115, radius = 16, knockback = 70, selfDamageMult = 0.5 },
		zoom = 1.3, adsSpread = 0.7, color = Color3.fromRGB(79, 90, 28), length = 3.1,
		sound = "rocket",
	},
}
Config.WeaponOrder = { "pistol", "smg", "ar", "shotgun", "sniper", "rocket" }

-- Joueur
Config.Player = {
	maxHealth = 100,
	maxShield = 100,
	walkSpeed = 16,
	sprintSpeed = 24,
	aimSpeed = 10,
	jumpPower = 50,
	spawnProtection = 2.0,
	respawnDelay = 3.0,
}

-- Objets à ramasser
Config.Pickups = {
	medkit = { heal = 50, respawn = 18, color = Color3.fromRGB(232, 67, 67), label = "Soin" },
	shield = { amount = 50, respawn = 22, color = Color3.fromRGB(63, 169, 255), label = "Bouclier" },
	ammo = { fraction = 0.5, respawn = 15, color = Color3.fromRGB(230, 196, 64), label = "Munitions" },
	weaponRespawn = 20,
}

-- Modes de jeu (PvP uniquement)
Config.Modes = {
	ffa = {
		label = "Mêlée générale", desc = "Chacun pour soi. Premier à 20 éliminations ou meilleur score après 5 min.",
		killTarget = 20, duration = 300, respawn = true, minPlayers = 2,
	},
	tdm = {
		label = "Équipes", desc = "Rouges contre Bleus. Première équipe à 40 éliminations ou meilleur score après 5 min.",
		killTarget = 40, duration = 300, respawn = true, minPlayers = 2, teams = true,
	},
	lms = {
		label = "Dernier survivant", desc = "Une seule vie. La zone se resserre : le dernier en vie gagne.",
		duration = 300, respawn = false, minPlayers = 2, zone = true,
	},
	duel = {
		label = "1 contre 1", desc = "Deux joueurs tirés au sort s'affrontent, les autres regardent. Premier à 5.",
		killTarget = 5, duration = 180, respawn = true, minPlayers = 2, duel = true,
	},
}
Config.ModeOrder = { "ffa", "tdm", "lms", "duel" }

Config.Round = {
	intermission = 15,
	endScreen = 7,
}

-- Zone du Dernier survivant : { attente, durée du rétrécissement, rayon final, dégâts/s }
Config.Zone = {
	startRadius = 280,
	phases = {
		{ wait = 30, shrink = 25, radius = 180, dps = 2 },
		{ wait = 25, shrink = 20, radius = 110, dps = 4 },
		{ wait = 20, shrink = 20, radius = 60, dps = 7 },
		{ wait = 15, shrink = 15, radius = 25, dps = 10 },
		{ wait = 10, shrink = 20, radius = 0, dps = 15 },
	},
}

-- Boutique (pièces gagnées en jeu ou achetées en Robux)
-- Armes de départ : l'arme choisie est donnée à chaque apparition, en plus du pistolet.
Config.ShopWeapons = {
	{ id = "smg", price = 400 },
	{ id = "ar", price = 800 },
	{ id = "shotgun", price = 800 },
	{ id = "sniper", price = 1200 },
	{ id = "rocket", price = 2000 },
}

-- Skins : couleur du torse / des membres
Config.Skins = {
	{ id = "default", name = "Mon avatar", price = 0 },
	{ id = "rouge", name = "Commando rouge", price = 150, torso = Color3.fromRGB(181, 71, 58), limbs = Color3.fromRGB(60, 40, 36) },
	{ id = "bleu", name = "Marine", price = 150, torso = Color3.fromRGB(61, 111, 168), limbs = Color3.fromRGB(36, 44, 60) },
	{ id = "camo", name = "Camouflage", price = 300, torso = Color3.fromRGB(79, 110, 60), limbs = Color3.fromRGB(110, 92, 60) },
	{ id = "neige", name = "Arctique", price = 300, torso = Color3.fromRGB(235, 240, 245), limbs = Color3.fromRGB(150, 165, 180) },
	{ id = "neon", name = "Néon", price = 600, torso = Color3.fromRGB(40, 255, 200), limbs = Color3.fromRGB(255, 40, 200), neon = true },
	{ id = "or", name = "Or massif", price = 1500, torso = Color3.fromRGB(240, 190, 40), limbs = Color3.fromRGB(200, 150, 30), metal = true, vipFree = true },
}

-- Sons : remplace les ids par des sons du Creator Store si tu veux (« rbxassetid://123 »)
Config.Sounds = {
	pistol = { id = "rbxasset://sounds/clickfast.wav", speed = 0.6, volume = 0.9 },
	smg = { id = "rbxasset://sounds/clickfast.wav", speed = 0.8, volume = 0.7 },
	ar = { id = "rbxasset://sounds/clickfast.wav", speed = 0.5, volume = 0.9 },
	shotgun = { id = "rbxasset://sounds/collide.wav", speed = 0.6, volume = 1 },
	sniper = { id = "rbxasset://sounds/collide.wav", speed = 0.45, volume = 1 },
	rocket = { id = "rbxasset://sounds/swoosh.wav", speed = 0.7, volume = 1 },
	hit = { id = "rbxasset://sounds/electronicpingshort.wav", speed = 1.6, volume = 0.5 },
	kill = { id = "rbxasset://sounds/electronicpingshort.wav", speed = 1.0, volume = 0.8 },
	reload = { id = "rbxasset://sounds/button.wav", speed = 0.8, volume = 0.6 },
	empty = { id = "rbxasset://sounds/button.wav", speed = 1.6, volume = 0.5 },
	pickup = { id = "rbxasset://sounds/electronicpingshort.wav", speed = 0.8, volume = 0.5 },
}

Config.Arena = {
	half = 180, -- demi-côté de l'arène en studs
	lobbyY = 400, -- hauteur de la zone d'attente
}

function Config.getProductById(productId: number)
	for _, p in Config.Products do
		if p.id == productId and p.id ~= 0 then
			return p
		end
	end
	return nil
end

function Config.getSkin(id: string)
	for _, s in Config.Skins do
		if s.id == id then
			return s
		end
	end
	return nil
end

function Config.getShopWeapon(id: string)
	for _, w in Config.ShopWeapons do
		if w.id == id then
			return w
		end
	end
	return nil
end

return Config
