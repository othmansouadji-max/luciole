# Arène — jeu de tir 3D contre des bots

Jeu de tir à la troisième personne, low-poly, dans le navigateur. Pas de construction, pas de multijoueur : uniquement des bots.

**Jouer hors ligne** : ouvrir `dist/index.html` (fichier unique autonome) par double-clic.

## Modes de jeu (solo ou en salon)

- **Mêlée générale** : chacun pour soi, premier au nombre d'éliminations ou meilleur score au temps.
- **Dernier survivant** : une vie, zone qui rétrécit.
- **Équipe contre bots** : les joueurs humains ensemble contre les bots, pas de tir allié.
- **1 contre 1** : contre ton ami en salon, ou contre un bot en solo.
- **Zombies** : vagues de plus en plus dures (nombre, vitesse, résistance, coureurs dès la vague 4, Mastodonte toutes les 5 vagues). Armes cheatées débloquées : Minigun laser (vague 1), Canon plasma (vague 3), Railgun perforant (vague 5), touches 7-8-9. Les joueurs tombés reviennent à la vague suivante ; partie perdue quand tout le monde est à terre.

Réglages des vagues et des armes dans `src/config.js` (`MODES.zombie`, `WEAPONS`).

## Jouer en ligne avec des amis

1. Un joueur clique **Créer un salon** : un code de 5 caractères s'affiche.
2. Les amis ouvrent le même site, tapent le code puis **Rejoindre**.
3. L'hôte choisit le mode et les bots, puis **Lancer la partie**. On peut aussi rejoindre une partie en cours.

Fonctionnement : connexion directe entre navigateurs (WebRTC, bibliothèque PeerJS). L'ordinateur de l'hôte fait tourner la partie (bots, dégâts, zone) ; si l'hôte quitte, le salon se ferme. La mise en relation passe par le serveur public gratuit de PeerJS (`0.peerjs.com`). Certains réseaux stricts (entreprise, certaines box 4G) peuvent bloquer la connexion directe. Pour utiliser son propre serveur PeerJS : ajouter `?peer=hote:port` à l'adresse.

Le mode en ligne ne marche pas dans l'aperçu claude.ai (WebRTC bloqué) : utiliser le site GitHub Pages.

## Développement

```bash
npm install
npm run dev      # serveur de développement
npm run build    # produit dist/index.html (un seul fichier, tout inclus)
```

## Contrôles (modifiables dans Réglages)

| Action | Touche |
|---|---|
| Déplacements | ZQSD (AZERTY) / WASD (QWERTY) — touches physiques, donc les deux fonctionnent |
| Viser / zoom | clic droit (lunette pour le sniper) |
| Tirer | clic gauche |
| Sprint / Accroupi / Saut | Maj / Ctrl ou C / Espace |
| Recharger / Ramasser | R / E |
| Armes | 1-6 ou molette |
| Scores / Pause | Tab / Échap |

Ctrl+W ferme l'onglet dans certains navigateurs : `C` est donc aussi lié à « s'accroupir ».

## Organisation du code (`src/`)

- `config.js` — **toutes les stats** : armes, difficultés, joueur, bonus, modes, touches.
- `map.js` — arène 120 × 120 m (tour, 2 maisons, cabane, poste de guet, hangar, couvertures).
- `physics.js` — collisions AABB, gravité, montée de marches, raycasts.
- `nav.js` — graphe de navigation 1 m généré automatiquement sur toutes les surfaces (étages compris), A*.
- `bot.js` — IA : perception (champ de vision, ouïe), patrouille, ramassage, poursuite, strafe, couverture, fuite pour se soigner, zone.
- `fighter.js` — joueur et bots : santé, bouclier, inventaire, tir, dispersion.
- `game.js` — modes (mêlée générale, dernier survivant), roquettes/explosions, bonus, réapparitions.
- `net.js` — salons et connexions WebRTC. `netgame.js` — synchronisation hôte / invités.
- `zombie.js` — IA des zombies et gestion des vagues.
- `player.js` — contrôles et caméra par-dessus l'épaule. `hud.js` — interface. `audio.js` — sons Web Audio.
