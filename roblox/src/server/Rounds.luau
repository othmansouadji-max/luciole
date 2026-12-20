-- Manches : attente, vote, modes PvP (mêlée, équipes, dernier survivant, duel), récompenses
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Teams = game:GetService("Teams")
local Workspace = game:GetService("Workspace")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Config = require(Shared:WaitForChild("Config"))
local Remotes = require(Shared:WaitForChild("Remotes"))

local Rounds = {}

local Map, Combat, Pickups, Data, Shop
local State = Remotes.State

local phase = "waiting" -- waiting | intermission | round | ended
local modeKey: string? = nil
local participants: { [Player]: boolean } = {}
local alive: { [Player]: boolean } = {}
local votes: { [Player]: string } = {}
local spawnToken: { [Player]: number } = {}
local duelCount: { [Player]: number } = {}
local teamScore = { Rouges = 0, Bleus = 0 }
local roundOver = false
local winnerText = ""
local winners: { Player } = {}

local redTeam: Team, blueTeam: Team
local zone = { part = nil :: Part?, cx = 0, cz = 0, r = 0, dps = 0 }

local function now()
	return Workspace:GetServerTimeNow()
end

local function playerCount()
	return #Players:GetPlayers()
end

local function stat(player: Player, name: string): IntValue?
	local ls = player:FindFirstChild("leaderstats")
	return ls and ls:FindFirstChild(name) :: IntValue?
end

local function mode()
	return modeKey and Config.Modes[modeKey]
end

-------------------------------------------------------------------------------
-- Apparence : skin, étiquette de nom
-------------------------------------------------------------------------------
local function applySkin(player: Player, char: Model)
	local d = Data.get(player)
	local skin = d and Config.getSkin(d.skin)
	if skin and skin.vipFree and not Data.isVip(player) and not d.skins[skin.id] then
		skin = nil
	end
	if not skin or skin.id == "default" then
		return
	end
	for _, c in char:GetChildren() do
		if c:IsA("Shirt") or c:IsA("Pants") or c:IsA("ShirtGraphic") then
			c:Destroy()
		end
	end
	local bc = char:FindFirstChildOfClass("BodyColors")
	if bc then
		bc.TorsoColor3 = skin.torso
		bc.LeftArmColor3 = skin.torso
		bc.RightArmColor3 = skin.torso
		bc.LeftLegColor3 = skin.limbs
		bc.RightLegColor3 = skin.limbs
	end
	for _, p in char:GetChildren() do
		if p:IsA("BasePart") and p.Name ~= "HumanoidRootPart" and p.Name ~= "Head" then
			local leg = string.find(p.Name, "Leg") or string.find(p.Name, "Foot")
			p.Color = if leg then skin.limbs else skin.torso
			if skin.neon then
				p.Material = Enum.Material.Neon
			elseif skin.metal then
				p.Material = Enum.Material.Metal
			end
		end
	end
end

local function nameTag(player: Player, char: Model)
	local head = char:FindFirstChild("Head")
	local hum = char:FindFirstChildOfClass("Humanoid")
	if not head or not hum then
		return
	end
	hum.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.None
	local old = head:FindFirstChild("NameTag")
	if old then
		old:Destroy()
	end
	local bb = Instance.new("BillboardGui")
	bb.Name = "NameTag"
	bb.Size = UDim2.fromOffset(200, 24)
	bb.StudsOffset = Vector3.new(0, 2.4, 0)
	bb.MaxDistance = 90
	local tl = Instance.new("TextLabel")
	tl.Size = UDim2.fromScale(1, 1)
	tl.BackgroundTransparency = 1
	tl.Font = Enum.Font.GothamBold
	tl.TextScaled = true
	tl.TextStrokeTransparency = 0.3
	local vip = Data.isVip(player)
	tl.Text = (if vip then "👑 " else "") .. player.DisplayName
	if player.Team and not player.Neutral then
		tl.TextColor3 = player.TeamColor.Color
	elseif vip then
		tl.TextColor3 = Color3.fromRGB(255, 210, 60)
	else
		tl.TextColor3 = Color3.new(1, 1, 1)
	end
	tl.Parent = bb
	bb.Parent = head
end

function Rounds.refreshLook(player: Player)
	local char = player.Character
	if char then
		applySkin(player, char)
		nameTag(player, char)
	end
end

-------------------------------------------------------------------------------
-- Apparition
-------------------------------------------------------------------------------
local function enemiesOf(player: Player): { Vector3 }
	local res = {}
	for _, p in Players:GetPlayers() do
		if p ~= player and p:GetAttribute("InArena") then
			local m = mode()
			local sameTeam = m and m.teams and p.Team == player.Team
			local root = p.Character and p.Character:FindFirstChild("HumanoidRootPart") :: BasePart?
			if root and not sameTeam then
				table.insert(res, root.Position)
			end
		end
	end
	return res
end

local function findSpawn(player: Player): CFrame
	local pts = Map.spawnPoints
	local enemies = enemiesOf(player)
	local best, bestScore = pts[math.random(#pts)], -1
	for _ = 1, 24 do
		local p = pts[math.random(#pts)]
		local score = math.huge
		for _, e in enemies do
			score = math.min(score, (Vector3.new(e.X, 0, e.Z) - p).Magnitude)
		end
		if zone.part and modeKey == "lms" then
			local dz = Vector3.new(p.X - zone.cx, 0, p.Z - zone.cz).Magnitude
			if dz > zone.r - 10 then
				score -= 10000
			end
		end
		if score > bestScore then
			best, bestScore = p, score
		end
	end
	-- regarder vers le centre
	local pos = best + Vector3.new(0, 4, 0)
	return CFrame.lookAt(pos, Vector3.new(0, pos.Y, 0))
end

-- where = "arena" | "lobby"
local function spawnPlayer(player: Player, where: string)
	if not player.Parent then
		return
	end
	spawnToken[player] = (spawnToken[player] or 0) + 1
	local token = spawnToken[player]
	player:SetAttribute("InArena", where == "arena")
	player:SetAttribute("Spectating", where ~= "arena" and (phase == "round" or phase == "ended"))
	local ok, err = pcall(function()
		player:LoadCharacter()
	end)
	if not ok then
		warn("[Rounds] LoadCharacter :", err)
		return
	end
	if spawnToken[player] ~= token or not player.Character then
		return
	end
	local char = player.Character
	local d = Data.get(player)
	if where == "arena" then
		char:PivotTo(findSpawn(player))
		alive[player] = true
		Combat.resetInventory(player, d and d.loadout or "pistol")
		Combat.protect(char, Config.Player.spawnProtection)
	else
		char:PivotTo(Map.lobbySpawn())
		Combat.resetInventory(player, "pistol")
	end
	applySkin(player, char)
	nameTag(player, char)
end

local function respawnLater(player: Player, where: string, delay: number)
	spawnToken[player] = (spawnToken[player] or 0) + 1
	local token = spawnToken[player]
	player:SetAttribute("RespawnAt", now() + delay)
	task.delay(delay, function()
		if spawnToken[player] == token and player.Parent then
			player:SetAttribute("RespawnAt", 0)
			spawnPlayer(player, where)
		end
	end)
end

-------------------------------------------------------------------------------
-- Règles de dégâts
-------------------------------------------------------------------------------
local function canDamage(attacker: Player?, victim: Player): boolean
	if phase ~= "round" and phase ~= "waiting" then
		return false
	end
	if not victim:GetAttribute("InArena") then
		return false
	end
	if attacker then
		if not attacker:GetAttribute("InArena") then
			return false
		end
		local m = mode()
		if phase == "round" and m and m.teams and attacker.Team == victim.Team then
			return false
		end
	end
	return true
end

-------------------------------------------------------------------------------
-- Fin de manche
-------------------------------------------------------------------------------
local function finish(text: string, list: { Player })
	if roundOver then
		return
	end
	roundOver = true
	winnerText = text
	winners = list
end

local function aliveCount(): (number, Player?)
	local n, last = 0, nil
	for p in alive do
		if participants[p] and p.Parent then
			n += 1
			last = p
		end
	end
	return n, last
end

local function checkWin()
	local m = mode()
	if not m or phase ~= "round" or roundOver then
		return
	end
	if modeKey == "ffa" or modeKey == "duel" then
		for p in participants do
			local k = stat(p, "Élim.")
			if k and k.Value >= m.killTarget then
				finish(p.DisplayName .. " remporte la manche !", { p })
				return
			end
		end
	elseif modeKey == "tdm" then
		for name, score in teamScore do
			if score >= m.killTarget then
				local team = if name == "Rouges" then redTeam else blueTeam
				local list = {}
				for p in participants do
					if p.Team == team then
						table.insert(list, p)
					end
				end
				finish("Victoire des " .. name .. " !", list)
				return
			end
		end
	elseif modeKey == "lms" then
		local n, last = aliveCount()
		if n <= 1 then
			if last then
				finish(last.DisplayName .. " est le dernier survivant !", { last })
			else
				finish("Personne n'a survécu…", {})
			end
		end
	end
end

local function onDeath(victim: Player, killer: Player?, weapon: string?, headshot: boolean)
	alive[victim] = nil
	local scoring = phase == "round" and participants[victim] and not roundOver
	if scoring then
		local dv = stat(victim, "Morts")
		if dv then
			dv.Value += 1
		end
		local d = Data.get(victim)
		if d then
			d.stats.deaths += 1
		end
	end
	if killer and scoring and participants[killer] then
		local k = stat(killer, "Élim.")
		if k then
			k.Value += 1
		end
		local d = Data.get(killer)
		if d then
			d.stats.kills += 1
		end
		local coins = Config.Rewards.kill + (if headshot then Config.Rewards.headshotBonus else 0)
		local got = Data.earn(killer, coins)
		Remotes.Notify:FireClient(killer, "Élimination +" .. got .. " pièces", "kill")
		if modeKey == "tdm" and killer.Team then
			local name = killer.Team.Name
			teamScore[name] = (teamScore[name] or 0) + 1
			State:SetAttribute("Score_" .. name, teamScore[name])
		end
	end
	Remotes.KillFeed:FireAllClients(killer and killer.DisplayName or nil, victim.DisplayName, weapon, headshot, killer and killer.TeamColor.Color or nil, victim.TeamColor.Color)
	if killer then
		Remotes.Notify:FireClient(victim, "Éliminé par " .. killer.DisplayName, "death")
	end

	-- réapparition
	local m = mode()
	if phase == "waiting" then
		respawnLater(victim, "arena", Config.Player.respawnDelay)
	elseif phase == "round" and participants[victim] and m and m.respawn and not roundOver then
		respawnLater(victim, "arena", Config.Player.respawnDelay)
	else
		respawnLater(victim, "lobby", Config.Player.respawnDelay)
	end
	checkWin()
end

-------------------------------------------------------------------------------
-- Zone (Dernier survivant)
-------------------------------------------------------------------------------
local function zoneVisual()
	local p = Instance.new("Part")
	p.Name = "Zone"
	p.Anchored = true
	p.CanCollide = false
	p.CanQuery = false
	p.CanTouch = false
	p.CastShadow = false
	p.Shape = Enum.PartType.Cylinder
	p.Material = Enum.Material.ForceField
	p.Color = Color3.fromRGB(120, 80, 255)
	p.Transparency = 0.2
	p.Parent = Workspace
	return p
end

local function setZone(r: number)
	zone.r = math.max(0, r)
	State:SetAttribute("ZoneR", zone.r)
	if zone.part then
		local d = math.max(zone.r * 2, 0.2)
		zone.part.Size = Vector3.new(400, d, d)
		zone.part.CFrame = CFrame.new(zone.cx, 150, zone.cz) * CFrame.Angles(0, 0, math.rad(90))
	end
end

local function startZone()
	local a = math.random() * math.pi * 2
	local off = math.random() * 50
	zone.cx, zone.cz = math.cos(a) * off, math.sin(a) * off
	zone.dps = 1
	State:SetAttribute("ZoneX", zone.cx)
	State:SetAttribute("ZoneZ", zone.cz)
	zone.part = zoneVisual()
	setZone(Config.Zone.startRadius)
	task.spawn(function()
		for i, ph in Config.Zone.phases do
			if roundOver or phase ~= "round" then
				return
			end
			State:SetAttribute("ZoneNext", ph.radius)
			State:SetAttribute("ZoneShrinkAt", now() + ph.wait)
			State:SetAttribute("ZonePhase", i)
			task.wait(ph.wait)
			if roundOver or phase ~= "round" then
				return
			end
			Remotes.Notify:FireAllClients("La zone se resserre !", "zone")
			zone.dps = ph.dps
			local r0, t0 = zone.r, os.clock()
			while os.clock() - t0 < ph.shrink do
				if roundOver or phase ~= "round" then
					return
				end
				setZone(r0 + (ph.radius - r0) * ((os.clock() - t0) / ph.shrink))
				task.wait(0.1)
			end
			setZone(ph.radius)
		end
	end)
end

local function stopZone()
	if zone.part then
		zone.part:Destroy()
		zone.part = nil
	end
	State:SetAttribute("ZoneR", nil)
	State:SetAttribute("ZoneNext", nil)
	State:SetAttribute("ZoneShrinkAt", nil)
end

local function zoneDamage()
	if not zone.part then
		return
	end
	for p in alive do
		local root = p.Character and p.Character:FindFirstChild("HumanoidRootPart") :: BasePart?
		if root then
			local d = Vector3.new(root.Position.X - zone.cx, 0, root.Position.Z - zone.cz).Magnitude
			if d > zone.r then
				Combat.damage(p, zone.dps, nil, "zone", false, nil)
			end
		end
	end
end

-------------------------------------------------------------------------------
-- Équipes
-------------------------------------------------------------------------------
local function setupTeams()
	redTeam = Teams:FindFirstChild("Rouges") :: Team
	if not redTeam then
		redTeam = Instance.new("Team")
		redTeam.Name = "Rouges"
		redTeam.TeamColor = BrickColor.new("Bright red")
		redTeam.AutoAssignable = false
		redTeam.Parent = Teams
	end
	blueTeam = Teams:FindFirstChild("Bleus") :: Team
	if not blueTeam then
		blueTeam = Instance.new("Team")
		blueTeam.Name = "Bleus"
		blueTeam.TeamColor = BrickColor.new("Bright blue")
		blueTeam.AutoAssignable = false
		blueTeam.Parent = Teams
	end
end

local function smallerTeam(): Team
	local r, b = 0, 0
	for p in participants do
		if p.Team == redTeam then
			r += 1
		elseif p.Team == blueTeam then
			b += 1
		end
	end
	return if r <= b then redTeam else blueTeam
end

local function clearTeams()
	for _, p in Players:GetPlayers() do
		p.Team = nil
		p.Neutral = true
	end
end

-------------------------------------------------------------------------------
-- Boucle principale
-------------------------------------------------------------------------------
local function setPhase(p: string, endsAt: number?)
	phase = p
	State:SetAttribute("Phase", p)
	State:SetAttribute("EndsAt", endsAt or 0)
end

local function resetScores()
	for _, p in Players:GetPlayers() do
		local k, d = stat(p, "Élim."), stat(p, "Morts")
		if k then
			k.Value = 0
		end
		if d then
			d.Value = 0
		end
	end
	teamScore = { Rouges = 0, Bleus = 0 }
	State:SetAttribute("Score_Rouges", 0)
	State:SetAttribute("Score_Bleus", 0)
end

local function updateVotes()
	local counts = {}
	for _, k in Config.ModeOrder do
		counts[k] = 0
	end
	for p, k in votes do
		if p.Parent and counts[k] then
			counts[k] += 1
		end
	end
	for k, n in counts do
		State:SetAttribute("Vote_" .. k, n)
	end
	return counts
end

local function pickMode(): string
	local counts = updateVotes()
	local best, bestN = {}, -1
	for _, k in Config.ModeOrder do
		local m = Config.Modes[k]
		if playerCount() >= m.minPlayers then
			if counts[k] > bestN then
				best, bestN = { k }, counts[k]
			elseif counts[k] == bestN then
				table.insert(best, k)
			end
		end
	end
	if #best == 0 then
		return "ffa"
	end
	return best[math.random(#best)]
end

local function pickDuelists(): { Player }
	local list = Players:GetPlayers()
	table.sort(list, function(a, b)
		local ca, cb = duelCount[a] or 0, duelCount[b] or 0
		if ca ~= cb then
			return ca < cb
		end
		return a.UserId < b.UserId
	end)
	-- un peu de hasard parmi ceux qui ont le moins joué
	local pool = {}
	local minC = duelCount[list[1]] or 0
	for _, p in list do
		if (duelCount[p] or 0) == minC then
			table.insert(pool, p)
		end
	end
	local res = {}
	while #res < 2 and #pool > 0 do
		table.insert(res, table.remove(pool, math.random(#pool)))
	end
	for _, p in list do
		if #res >= 2 then
			break
		end
		if not table.find(res, p) then
			table.insert(res, p)
		end
	end
	for _, p in res do
		duelCount[p] = (duelCount[p] or 0) + 1
	end
	return res
end

local function waitingPhase()
	setPhase("waiting")
	modeKey = nil
	State:SetAttribute("Mode", "")
	State:SetAttribute("Message", "En attente d'un autre joueur… échauffement libre")
	for _, p in Players:GetPlayers() do
		if not p:GetAttribute("InArena") then
			task.spawn(spawnPlayer, p, "arena")
		end
	end
	while playerCount() < 2 do
		task.wait(1)
	end
end

local function intermission(): boolean
	setPhase("intermission", now() + Config.Round.intermission)
	State:SetAttribute("Message", "Vote pour le prochain mode !")
	table.clear(votes)
	updateVotes()
	table.clear(participants)
	table.clear(alive)
	clearTeams()
	for _, p in Players:GetPlayers() do
		task.spawn(spawnPlayer, p, "lobby")
	end
	local t0 = os.clock()
	while os.clock() - t0 < Config.Round.intermission do
		task.wait(0.5)
		if playerCount() < 2 then
			return false
		end
	end
	return true
end

local function runRound()
	modeKey = pickMode()
	local m = Config.Modes[modeKey]
	roundOver = false
	winners = {}
	winnerText = ""
	resetScores()
	Combat.clearRockets()
	Pickups.resetAll()
	table.clear(participants)
	table.clear(alive)
	State:SetAttribute("Mode", modeKey)
	State:SetAttribute("Duel", "")

	local list = if m.duel then pickDuelists() else Players:GetPlayers()
	if m.teams then
		-- mélange puis alternance
		for i = #list, 2, -1 do
			local j = math.random(i)
			list[i], list[j] = list[j], list[i]
		end
		for i, p in list do
			p.Neutral = false
			p.Team = if i % 2 == 1 then redTeam else blueTeam
		end
	end
	for _, p in list do
		participants[p] = true
	end
	if m.duel then
		State:SetAttribute("Duel", list[1].DisplayName .. "  contre  " .. list[2].DisplayName)
	end
	setPhase("round", now() + m.duration)
	State:SetAttribute("Message", m.label)
	if m.zone then
		startZone()
	end
	for _, p in Players:GetPlayers() do
		task.spawn(spawnPlayer, p, if participants[p] then "arena" else "lobby")
	end
	Remotes.Notify:FireAllClients(m.label .. " — " .. m.desc, "mode")

	local endsAt = now() + m.duration
	local lastZoneTick = os.clock()
	while not roundOver do
		task.wait(0.2)
		if os.clock() - lastZoneTick >= 1 then
			lastZoneTick = os.clock()
			zoneDamage()
		end
		-- départs
		for p in participants do
			if not p.Parent then
				participants[p] = nil
				alive[p] = nil
			end
		end
		local count = 0
		for _ in participants do
			count += 1
		end
		if m.duel and count < 2 then
			local left = next(participants)
			if left then
				finish(left.DisplayName .. " gagne (adversaire parti)", { left })
			else
				finish("Duel annulé", {})
			end
		elseif count < 2 and not m.zone then
			local left = next(participants)
			finish("Plus assez de joueurs", if left then { left } else {})
		end
		checkWin()
		if not roundOver and now() >= endsAt then
			-- temps écoulé : meilleur score
			if m.teams then
				local r, b = teamScore.Rouges, teamScore.Bleus
				if r == b then
					finish("Égalité !", {})
				else
					local team = if r > b then redTeam else blueTeam
					local l = {}
					for p in participants do
						if p.Team == team then
							table.insert(l, p)
						end
					end
					finish("Victoire des " .. team.Name .. " !", l)
				end
			else
				local best, bestK = nil, -1
				for p in participants do
					if not m.zone or alive[p] then
						local k = stat(p, "Élim.")
						local v = k and k.Value or 0
						if v > bestK then
							best, bestK = p, v
						end
					end
				end
				if best then
					finish(best.DisplayName .. " remporte la manche !", { best })
				else
					finish("Temps écoulé", {})
				end
			end
		end
	end

	-- résultats
	stopZone()
	setPhase("ended", now() + Config.Round.endScreen)
	State:SetAttribute("Message", winnerText)
	for p in participants do
		if p.Parent then
			local got = Data.earn(p, Config.Rewards.roundPlayed)
			if table.find(winners, p) then
				got += Data.earn(p, Config.Rewards.roundWin)
				local d = Data.get(p)
				if d then
					d.stats.wins += 1
				end
				Remotes.Notify:FireClient(p, "Victoire ! +" .. got .. " pièces", "win")
			else
				Remotes.Notify:FireClient(p, "Manche terminée : +" .. got .. " pièces", "coins")
			end
		end
	end
	task.wait(Config.Round.endScreen)
end

-------------------------------------------------------------------------------
function Rounds.onPlayerJoined(player: Player)
	if phase == "waiting" then
		spawnPlayer(player, "arena")
	elseif phase == "round" and not roundOver then
		local m = mode()
		if m and m.respawn and not m.duel then
			participants[player] = true
			if m.teams then
				player.Neutral = false
				player.Team = smallerTeam()
			end
			spawnPlayer(player, "arena")
		else
			spawnPlayer(player, "lobby")
		end
	else
		spawnPlayer(player, "lobby")
	end
end

function Rounds.start(deps)
	Map, Combat, Pickups, Data, Shop = deps.Map, deps.Combat, deps.Pickups, deps.Data, deps.Shop
	setupTeams()
	Combat.canDamage = canDamage
	Combat.onDeath = onDeath
	Pickups.canUse = function(p: Player)
		return p:GetAttribute("InArena") == true and (phase == "round" or phase == "waiting")
	end
	Remotes.Vote.OnServerEvent:Connect(function(player, k)
		if phase == "intermission" and typeof(k) == "string" and Config.Modes[k] then
			votes[player] = k
			updateVotes()
		end
	end)
	Players.PlayerRemoving:Connect(function(p)
		votes[p] = nil
		participants[p] = nil
		alive[p] = nil
		spawnToken[p] = nil
		duelCount[p] = nil
	end)
	task.spawn(function()
		while true do
			if playerCount() < 2 then
				waitingPhase()
			end
			if intermission() then
				local ok, err = pcall(runRound)
				if not ok then
					warn("[Rounds] erreur de manche :", err)
					stopZone()
					task.wait(2)
				end
			end
		end
	end)
end

return Rounds
