# Arène — version Roblox (PvP uniquement)

Jeu de tir à la troisième personne, joueurs contre joueurs (aucun bot), avec boutique en pièces et en Robux.

## Contenu

- **Modes** (vote entre chaque manche, 2 joueurs minimum) :
  - Mêlée générale : premier à 20 éliminations, ou meilleur score après 5 min.
  - Équipes : Rouges contre Bleus, première équipe à 40 éliminations.
  - Dernier survivant : une seule vie, la zone violette se resserre.
  - 1 contre 1 : deux joueurs tirés au sort, premier à 5. Les autres regardent.
- Seul sur le serveur : échauffement libre dans l'arène en attendant un adversaire.
- **6 armes** : pistolet, SMG, fusil d'assaut, fusil à pompe, sniper avec lunette, lance-roquettes avec explosion et recul. Ramassage avec **E**.
- Soins, boucliers et munitions sur la carte. Protection de 2 s à l'apparition.
- **Économie** :
  - Pièces gagnées : 10 par élimination, +5 si tir à la tête, +10 par manche jouée, +50 par victoire.
  - Pièces achetables en Robux (3 packs).
  - Pass **VIP** : pièces x2, nom doré 👑, skin « Or massif » offert.
  - Boutique (touche **B**) : arme de départ (donnée à chaque apparition) et skins.
  - Sauvegarde automatique (DataStore). Achats Robux traités de façon sûre, sans double crédit.

## Commandes

| Action | Clavier / souris |
|---|---|
| Se déplacer / sauter | ZQSD ou WASD / Espace |
| Sprint | Maj gauche |
| Tirer / viser | Clic gauche / clic droit |
| Recharger | R |
| Changer d'arme | 1 à 6, molette |
| Ramasser | E |
| Boutique | B |
| Regarder la partie (éliminé) | V, clic pour changer de joueur |

Sur mobile et manette, les boutons Tir, Viser, Recharger et Arme s'affichent automatiquement.

## Mise en ligne, étape par étape

1. **Ouvrir le jeu.** Ouvre `Arene.rbxlx` dans Roblox Studio, puis *File → Publish to Roblox* (crée une nouvelle expérience).
2. **Activer la sauvegarde.** *Home → Game Settings → Security* : active **Enable Studio Access to API Services** (sinon les pièces ne sont pas sauvegardées quand tu testes dans Studio).
3. **Créer les articles payants** sur le [Creator Dashboard](https://create.roblox.com/dashboard/creations) → ton expérience → *Monetization* :
   - *Passes* : crée le pass « VIP » et fixe son prix (199 R$ conseillé).
   - *Developer Products* : crée 3 produits, par exemple « 500 pièces » (49 R$), « 1500 pièces » (129 R$), « 5000 pièces » (349 R$).
4. **Coller les identifiants.** Copie chaque ID dans `ReplicatedStorage → Shared → Config` (ou dans `src/shared/Config.luau`) :
   ```lua
   Config.VipPassId = 123456789
   Config.Products = {
       { id = 111, coins = 500, ... },
       { id = 222, coins = 1500, ... },
       { id = 333, coins = 5000, ... },
   }
   ```
   Tant qu'un ID vaut 0, l'article apparaît « BIENTÔT » dans la boutique.
5. **Publier à nouveau** (*File → Publish to Roblox*), puis rends le jeu public dans *Game Settings → Permissions*.

Pour tester à plusieurs dans Studio : *Test → Clients and Servers → 2 joueurs → Start*.

## Réglages

Tout l'équilibrage est dans `Config.luau` : dégâts et cadence des armes, prix de la boutique, récompenses, durées des manches, phases de la zone. Les sons utilisent des sons intégrés à Roblox. Tu peux les remplacer par des sons du Creator Store (`rbxassetid://…`) dans `Config.Sounds`.

La carte est construite par le script au lancement : elle n'apparaît donc pas dans Studio avant de cliquer sur *Play*.

## Pour les développeurs (Rojo)

```
src/shared/   → ReplicatedStorage.Shared   (Config, Remotes)
src/server/   → ServerScriptService.Server (Map, Combat, Pickups, Rounds, Data, Shop)
src/client/   → StarterPlayerScripts.Client (Weapons, View, Hud, ShopUI, Effects)
```

- `rojo build default.project.json -o Arene.rbxlx` régénère le fichier.
- `rojo serve` synchronise les sources avec Studio.

Les tirs sont détectés par le client et vérifiés par le serveur (arme équipée, cadence, munitions, distance, ligne de vue). Les roquettes sont simulées par le serveur.

## Règles Roblox à respecter

- Les achats Robux passent uniquement par `MarketplaceService` : ne promets jamais d'échange contre de l'argent réel hors Roblox.
- Les armes achetables existent aussi sur la carte : le jeu ne devient pas « payer pour gagner ».
- Remplis le questionnaire de maturité (*Experience Questionnaire*) : un jeu de tir sans sang est généralement classé « Modéré » (violence légère).
