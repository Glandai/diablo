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
| `src/portrait.js` | Le filtre encre et aquarelle appliqué au visage |

## La photo du joueur

Elle reste sur le téléphone, dans le `sessionStorage` de l'onglet : elle survit à un rechargement et disparaît quand l'onglet est fermé. Rien n'est envoyé.

Pour la suite du jeu, `joueur` (exporté par `src/studio.js`) contient `brut`, le carré d'origine de 384 px, et `dessin`, la version encrée. Le visage est cadré dans l'ovale `OVALE` de `src/portrait.js`.
