// Les mini-jeux jouables. Ajouter une carte = ajouter une ligne ici, et son écran de jeu dans salon.js.
//   id      : identifiant envoyé aux autres téléphones
//   nom     : écrit sur la carte
//   regle   : dite quand la carte est choisie (*mot* : crié)
//   fond    : [couleur, ombre] de l'illustration
//   dessin  : l'illustration, dans une case de 100 × 100 ; p(tracé, couleur) peint et cerne d'encre, t = secondes
const OS = '#f0deb6', OSO = '#c9a877', R = '#cf2a1e', J = '#eeaa24';
export const JEUX = [
  {
    id: 'club', nom: 'Le club', fond: ['#9c1a24', '#5e0e16'], regle: "Chaque soir, les *Agresseurs* en tuent un. Chaque matin, vous *votez* pour buter le coupable. Ou Kévin.",
    dessin(p, t) { // une boule à facettes
      const a = Math.floor(t * 6); p('M50 0 L50 20', null, 5); p('M12 54 a38 38 0 1 0 76 0 a38 38 0 1 0 -76 0Z', OSO);
      const X = (y, u) => 50 + Math.sqrt(Math.max(0, 38 * 38 - (y - 54) ** 2)) * u;
      for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { const y = 20 + r * 13.6, b = y + 13.6, k = (r * 2 + c + a) % 5; if (k < 3) { const u = c / 3 - 1, v = u + 1 / 3; p(`M${X(y, u)} ${y} L${X(y, v)} ${y} L${X(b, v)} ${b} L${X(b, u)} ${b}Z`, [R, OS, J][k], 1.5); } }
      p('M12 54 a38 38 0 1 0 76 0 a38 38 0 1 0 -76 0Z', null, 4.5); const e = a % 4 < 2 ? 1 : 0.6; p(`M84 ${18 - 14 * e} L87 ${15} L${87 + 13 * e} 18 L87 21 L84 ${18 + 14 * e} L81 21 L${81 - 13 * e} 18 L81 15Z`, '#fff3d2', 3);
    },
  },
];
export const jeu = (id) => JEUX.find((j) => j.id === id) ?? null;
