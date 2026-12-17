# DIABLO

Page d'accueil du jeu de soirée DIABLO, pensée pour le téléphone.

Le présentateur est un modèle 3D rendu en cel shading, encré, puis passé dans un léger shader de pixels. Le décor est un shader WebGL, l'écriture et les boutons sont dessinés sur toile. Aucune police ni image d'interface.

## Lancer en local

```bash
npm install
npm run dev
```

La page s'ouvre sur http://localhost:5173. `npm run build` régénère `app.js`, à committer avec les sources : GitHub Pages sert le dépôt tel quel.

## Où changer quoi

| Fichier | Contenu |
| --- | --- |
| `src/repliques.js` | Les répliques (`*mot*` = crié, en rouge) |
| `src/poses.js` | Les 5 positions et le changement de pose |
| `src/visage.js` | Yeux, sourcils, bouches |
| `src/diable.js` | Couleurs et shaders du présentateur |
| `src/decor.js` | Damier, flammes, coulures |
| `src/gonfle.js`, `src/alphabet.js` | Logo, lettres, bulle, champ, bouton |
| `src/studio.js` | L'écran photo : caméra, prise, garder ou refaire |
| `src/salon.js` | La cellule : entrée, liste des joueurs, code et annonces |
| `src/cellule.js` | La 3D de la cellule : décor, prisonniers, visage et pseudo |
| `src/scan.js` | Le QR code pour rejoindre (`?code=ABCD` dans l'adresse) |
| `src/reseau.js` | La liaison entre téléphones |
| `src/jeux.js` | Les cartes de mini-jeux : nom, règle, illustration |
| `src/soiree.js` | Écran de jeu du « Club » |
| `src/trous.js` | Écran de jeu de « Bouche-trou » |
| `src/trous/` | Bouche-trou : règles (`regles.js`), phrases à compléter et répliques (`textes.js`), cartes réponses (`cartes.js`) |
| `test.html`, `src/essai.js` | Banc d'essai : une partie avec des robots, tous les écrans visibles sur un PC |
| `src/club/` | Loup-garou : règles, rôles, textes, décors, murs tagués et personnages |
| `src/portrait.js` | Le filtre encre et aquarelle appliqué au visage |

## La photo du joueur

La photo est obligatoire pour entrer dans une partie. L'originale reste sur le téléphone, dans le `sessionStorage` de l'onglet : elle survit à un rechargement et disparaît quand l'onglet est fermé. Seule la version dessinée part vers les téléphones de la même partie.

Pour la suite du jeu, `joueur` (exporté par `src/studio.js`) contient `brut`, le carré d'origine de 384 px, et `dessin`, la version encrée. Le visage est cadré dans l'ovale `OVALE` de `src/portrait.js`.

## Le multijoueur

Un joueur crée la partie et reçoit un code de 4 lettres et un QR code ; jusqu'à 12 joueurs en tout. Les téléphones se parlent directement (WebRTC, via PeerJS). Le service public de PeerJS les met en relation, sans voir les pseudos ni les photos.

Certains réseaux (4G, box, Wi-Fi d'entreprise ou d'hôtel) interdisent la liaison directe. Au bout de 2 secondes, le téléphone concerné passe alors par un relais (`src/relais.js`) : un salon temporaire chez Supabase (projet « diablo », offre gratuite). Les messages sont chiffrés de bout en bout et rien n'est enregistré. Les autres joueurs gardent leur liaison directe.

L'offre gratuite met le projet en pause après 7 jours sans activité. `.github/workflows/reveil.yml` le réveille chaque jour, et chaque partie créée aussi. GitHub coupe ce réveil après 60 jours sans modification du dépôt : il se relance dans l'onglet Actions. Si le projet est en pause, le jeu marche toujours, mais sans relais.
