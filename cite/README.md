# Cité Libre — multijoueur en ligne (4 joueurs)

Jeu 3D low-poly à la troisième personne, jouable dans le navigateur entre amis : braquages, police, voitures, armes. Aucun asset externe : modèles, textures et sons sont générés en code.

## Jouer dans le navigateur (GitHub Pages)

Version en ligne, sans installation : https://othmansouadji-max.github.io/luciole/cite/play/

Dans cette version, il n'y a pas de serveur : les navigateurs se connectent directement entre eux (WebRTC, via le service de mise en relation public de PeerJS). Le navigateur du chef du salon fait tourner la logique du serveur (`server/hub.js` et `server/room.js`, le même code). Si le chef quitte, le joueur suivant reprend le salon et les autres s'y reconnectent automatiquement ; l'argent et les scores sont conservés, la police et les braquages en cours repartent de zéro. Le chef doit garder l'onglet du jeu au premier plan (un onglet en arrière-plan est ralenti par le navigateur).

Recompiler cette version après une modification : `npm run build:pages` (écrit dans `play/`, à committer).

## Lancer avec le serveur Node

```bash
npm install
npm start
```

Ouvre ensuite http://localhost:3000 (port modifiable avec la variable `PORT`). Un seul serveur Node sert le client et les WebSockets (`/ws`).
Pour jouer à plusieurs hors du réseau local, héberge le serveur sur une machine accessible (VPS, Render, Railway…) ou utilise un tunnel.

Développement : `npm run serve` dans un terminal, `npm run dev` dans un autre (Vite redirige `/ws` vers le port 3000).

## Salons

- Menu : pseudo, couleur, **Créer un salon** (code de 5 lettres, bouton copier, lien `?room=CODE`) ou **Rejoindre** avec le code.
- 4 joueurs max, erreurs claires (salon plein, code inconnu). Le chef lance la partie ; on peut rejoindre en cours de partie.
- Si le chef quitte, le rôle passe à un autre joueur. Reconnexion automatique (60 s de grâce, y compris après rechargement de la page).

## Commandes

| Touche | Action |
| --- | --- |
| ZQSD / WASD | Se déplacer / conduire |
| Souris, clic gauche, clic droit | Viser, tirer, viser/zoomer (lunette du sniper) |
| Maj / Espace | Sprint / saut (à pied), frein à main (en voiture) |
| E | Monter/descendre de sa voiture, prendre une voiture au garage, lancer un braquage |
| F | Monter en passager dans la voiture d'un ami |
| 1-6, molette, maintenir Q (A en AZERTY) | Armes / roue des armes |
| M | Menu véhicules (type + couleur) |
| H / G | Klaxon / sirène (voiture de patrouille) |
| T / Tab / R | Chat / classement / recharger |

## Contenu

- 6 armes débloquées (pistolet, mitraillette, fusil d'assaut, fusil à pompe, sniper, lance-roquettes), munitions infinies avec recharge automatique.
- 8 véhicules débloqués (citadine, sportive, supercar, muscle car, SUV, utilitaire, patrouille, moto) + garage de départ.
- Braquages (3 supérettes, bijouterie, banque) : restez dans la zone, puis semez la police pour encaisser le butin. Mourir avec la police aux trousses fait perdre la moitié du butin.
- Police gérée par le serveur (1 voiture par étoile, poursuite, tirs). Toucher la police augmente le niveau de recherche.
- Santé, gilets et billets à ramasser ; classement par argent.

## Architecture

- `shared/` : constantes, armes, véhicules, génération déterministe de la carte et collisions (utilisés par le client et le serveur).
- `server/` : HTTP + `ws`. Le serveur est maître de l'état partagé (braquages, argent, police, dégâts, ramassages) et valide cadence de tir, portée et distances d'interaction.
- `client/` : Three.js + Vite. Chaque client simule son joueur et sa voiture, envoie son état à 20 Hz ; les autres joueurs sont interpolés.
