# Arène — jeu de tir 3D contre des bots

Jeu de tir à la troisième personne, low-poly, dans le navigateur. Pas de construction, pas de multijoueur : uniquement des bots.

**Jouer hors ligne** : ouvrir `dist/index.html` (fichier unique autonome) par double-clic.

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
- `player.js` — contrôles et caméra par-dessus l'épaule. `hud.js` — interface. `audio.js` — sons Web Audio.
