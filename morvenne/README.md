# Le Château de Morvenne

Jeu d'horreur gothique en 3D, à la première personne, dans le navigateur. Sans combat, sans gore. Une partie dure de 20 à 30 minutes.

Automne 1923. Aurèle, restaurateur d'art, est enfermé dans le château de la comtesse Isaure de Morvenne. Pour en sortir, il doit retrouver les quatre notes de la berceuse de Lucien, l'enfant disparu en 1891, pendant que la Veilleuse erre dans les couloirs.

## Jouer

- Hors ligne : ouvrir `dist/index.html` dans un navigateur récent (Chrome, Edge, Firefox). Ce fichier unique contient tout le jeu (code, textures générées, sons synthétisés).
- Développement :

```bash
npm install
npm run dev
```

- Reconstruire le fichier unique :

```bash
npm run build
```

## Commandes

| Action | Touche |
|---|---|
| Se déplacer | ZQSD (AZERTY) / WASD (QWERTY) : position physique des touches |
| Regarder | souris |
| Courir (bruyant) | Maj |
| S'accroupir / se relever (silencieux) | Ctrl ou C (bascule) |
| Interagir, se cacher, sortir | E |
| Lanterne | F |
| Journal (objectifs, documents, objets) | Tab |
| Retenir son souffle (caché) | Espace (maintenir) |
| Pause | Échap |

Toutes les touches sont réaffectables dans Options. S'accroupir fonctionne en bascule pour éviter de maintenir Ctrl avec une touche de déplacement (Ctrl+W ferme l'onglet sur QWERTY).

## Structure du code (`src/`)

| Fichier | Rôle |
|---|---|
| `story.js` | Tous les textes : prologue, 8 documents, inscriptions, murmures, objectifs, énigmes, fins. À modifier librement. |
| `castle.js` | Plan dessiné à la main (grille ASCII), pièces, portes, objets, cachettes, mobilier, lumières |
| `world.js` | Construction du château, portes, collisions, escaliers, ligne de vue, réserve de lumières, poussière |
| `props.js` | Mobilier low-poly en primitives |
| `textures.js` | Textures générées par canvas |
| `player.js` | Déplacement, caméra, lanterne (ombres dynamiques), cachettes, souffle |
| `ghost.js` | La Veilleuse : modèle et IA (patrouille, enquête, poursuite, fouille, inspection des cachettes) |
| `nav.js` | Recherche de chemin A* |
| `interact.js` | Portes, clés, documents, fioles, sauvegardes, énigmes (portraits, coffre, leviers) |
| `events.js` | Événements scénarisés, jumpscares, fins |
| `audio.js` | Sons 100 % Web Audio : drone, tension, poursuite, cœur, souffle, murmures, boîte à musique |
| `post.js` | Post-traitement : grain, vignettage, distorsion liée à la peur, fondu |
| `ui.js` | HUD, journal, lecteur de documents, coffre, choix, menus |
| `save.js`, `config.js` | Sauvegarde localStorage, réglages, difficultés |
