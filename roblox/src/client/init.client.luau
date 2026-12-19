-- Point d'entrée client
local StarterGui = game:GetService("StarterGui")
local UserInputService = game:GetService("UserInputService")

local Effects = require(script.Effects)
local Weapons = require(script.Weapons)
local View = require(script.View)
local Hud = require(script.Hud)
local ShopUI = require(script.ShopUI)

-- on remplace la barre d'objets Roblox par notre propre interface
task.spawn(function()
	for _ = 1, 20 do
		local ok = pcall(function()
			StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.Backpack, false)
			StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.Health, false)
			StarterGui:SetCore("ResetButtonCallback", false)
		end)
		if ok then
			break
		end
		task.wait(0.5)
	end
end)

Effects.start()
Weapons.start()
View.start()
Hud.start()
ShopUI.start()

ShopUI.onProfile = function(p)
	if p then
		Hud.setCoins(p.coins, p.vip)
	end
end
if ShopUI.profile then
	ShopUI.onProfile(ShopUI.profile)
end
ShopUI.onToggle = function(open)
	View.freeMouse = open
end
Hud.onShopButton = function()
	ShopUI.toggle()
end

UserInputService.InputBegan:Connect(function(input, processed)
	if processed then
		return
	end
	if input.KeyCode == Enum.KeyCode.B or input.KeyCode == Enum.KeyCode.ButtonSelect then
		ShopUI.toggle()
	elseif input.KeyCode == Enum.KeyCode.Escape and ShopUI.open then
		ShopUI.toggle(false)
	end
end)
