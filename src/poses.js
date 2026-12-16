// Les 5 positions du présentateur. Il tient son micro dans la main à droite de
// l'écran (L) ; l'autre main (R) joue la scène.
// Directions dans le repère du buste : x = droite écran, y = haut, z = vers le joueur.
// b: bras, a: avant-bras, m: main, p: paume, doigts: 0 ouverts, 1 = index pointé, 2 = poing.
const MICRO = { b: [0.56, -0.8, 0.22], a: [-0.5, 0.3, 0.8], m: [-0.5, 0.06, 0.86], p: [-0.86, -0.1, -0.5], clav: 0.02, taille: 1.2, doigts: 2 };
export const POSES = {
  accueil: {
    hips: [0, 0, 0.05], spine: [0, 0.06, -0.04], chest: [-0.03, 0.1, -0.05], head: [0.08, 0.1, 0.12],
    L: MICRO,
    R: { b: [-0.62, -0.72, 0.1], a: [-0.78, 0.5, 0.42], m: [-0.88, 0.42, 0.2], p: [0.2, 0.5, 0.8], clav: 0.1, taille: 1.3 },
    visage: { ouvert: 0.85, sourcilG: [0, 0], sourcilD: [-3, 0.1], bouche: 'rictus' },
    boucle: (n) => ({ brasR: [0, 0, [0, -0.05, -0.08, -0.05][(n >> 1) % 4]], head: [0, 0, [0, 0.02, 0.04, 0.02][(n >> 2) % 4]] }),
  },
  pointe: {
    hips: [0, 0, 0.06], spine: [0.1, 0.14, 0.02], chest: [0.1, 0.16, -0.05], head: [0.02, -0.22, -0.1],
    L: { ...MICRO, b: [0.6, -0.72, 0.3], a: [-0.6, 0.32, 0.72] },
    R: { b: [-0.85, -0.2, 0.5], a: [-0.05, 0.12, 1], m: [0.15, -0.92, 0.4], p: [0.25, -0.2, -1], clav: 0.1, taille: 1.6, doigts: 1 },
    visage: { ouvert: 0.6, sourcilG: [2, 0.06], sourcilD: [2, 0.06], bouche: 'sourire' },
    boucle: (n) => ({ brasR: [[0, 0.06, 0, -0.04][(n >> 1) % 4], 0, 0] }),
  },
  reflechit: {
    hips: [0, 0, -0.05], spine: [0.02, -0.08, 0.04], chest: [0.02, -0.04, 0.05], head: [0.06, 0.16, -0.16],
    L: { b: [0.42, -0.86, 0.28], a: [0.3, 0.62, 0.7], m: [0.1, 0.35, 0.93], p: [-0.98, 0, 0.1], clav: 0.02, taille: 1.2, doigts: 2 },
    R: { b: [-0.45, -0.75, 0.48], a: [0.6, 0.72, 0.42], m: [0.4, 0.9, 0.12], p: [0.4, -0.1, -0.9], clav: 0, taille: 1.1, doigts: 1 },
    visage: { ouvert: 0.75, sourcilG: [1, 0], sourcilD: [-3.5, -0.1], bouche: 'moue', regard: 2.4 },
    boucle: (n) => ({ head: [[0, 0.03, 0.04, 0.03][(n >> 2) % 4], 0, 0] }),
  },
  triomphe: {
    hips: [0, 0, 0], spine: [-0.08, 0.06, 0.02], chest: [-0.12, 0.06, 0.04], head: [-0.14, 0, 0.08],
    L: { ...MICRO, b: [0.72, -0.64, 0.28], a: [-0.5, 0.36, 0.78] },
    R: { b: [-0.82, 0.45, 0.2], a: [-0.12, 0.98, 0.15], m: [-0.02, 1, 0.1], p: [0.1, 0, 1], clav: 0.35, taille: 1.35, doigts: 2 },
    visage: { ouvert: 0.5, sourcilG: [0, 0], sourcilD: [0, 0], bouche: 'grande' },
    boucle: (n) => ({ y: [0, 0.018, 0.026, 0.01][n % 4], brasR: [0, 0, [0, -0.1, -0.16, -0.06][n % 4]], head: [[0, -0.04, -0.06, -0.02][n % 4], 0, 0] }),
  },
  hanches: {
    hips: [0, 0, -0.1], spine: [-0.03, 0, 0.1], chest: [-0.06, -0.08, 0.06], head: [0.08, 0.1, -0.1],
    L: { b: [0.62, -0.76, 0.2], a: [0.42, 0.78, 0.46], m: [0.1, 0.45, 0.88], p: [-0.98, 0, 0.1], clav: 0.06, taille: 1.2, doigts: 2 },
    R: { b: [-0.78, -0.6, -0.15], a: [0.6, -0.68, 0.42], m: [0.85, -0.35, 0.3], p: [0.3, 0.3, -0.9], clav: 0.08, taille: 1.15 },
    visage: { ouvert: 0.95, sourcilG: [-3, -0.06], sourcilD: [1, 0.04], bouche: 'sourire' },
    boucle: (n) => ({ hips: [0, 0, [0, 0.03, 0.05, 0.03][(n >> 2) % 4]] }),
  },
};
export const NOMS = Object.keys(POSES);

// Changement de pose en quelques images très courtes. Au toucher, on saute l'élan
// (première image) : la traînée part tout de suite.
export const TRANSITION = [
  { t: -0.14, s: 0.9 },
  { t: 0.6, s: 1.12, trainee: 16, tour: 0.5 }, { t: 1.12, s: 1.06, trainee: 6, tour: 0.1, choc: true },
  { t: 1.05, s: 0.94 }, { t: 1, s: 1.015 },
];
