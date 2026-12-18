// Les mini-jeux jouables. Ajouter une carte = ajouter une ligne ici, et son écran de jeu dans ECRANS (salon.js).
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
  {
    id: 'trous', nom: 'Bouche-trou', fond: ['#d98a1c', '#a5560f'], regle: "Chacun écrit *3 cartes*. On bouche les trous avec sa main, puis on vote.",
    dessin(p, t) { // une ventouse au-dessus d'un trou
      const b = [0, -7, -11, -7, 0, 2][Math.floor(t * 6) % 6]; p('M8 84 a42 12 0 1 0 84 0 a42 12 0 1 0 -84 0Z', OS); p('M19 84 a31 7.5 0 1 0 62 0 a31 7.5 0 1 0 -62 0Z', '#120806');
      const y = (n) => n + b; p(`M44 ${y(4)} Q50 ${y(0)} 56 ${y(4)} L55 ${y(48)} L45 ${y(48)}Z`, OSO); p(`M45 ${y(16)} L55 ${y(14)}`, null, 2.5); p(`M38 ${y(47)} Q50 ${y(42)} 62 ${y(47)} L64 ${y(54)} Q78 ${y(60)} 78 ${y(76)} Q50 ${y(86)} 22 ${y(76)} Q22 ${y(60)} 36 ${y(54)}Z`, R); p(`M31 ${y(68)} Q33 ${y(61)} 40 ${y(59)}`, null, 2.5); p(`M37 ${y(54)} Q50 ${y(59)} 63 ${y(54)}`, null, 3);
    },
  },
  {
    id: 'roulette', nom: 'Roulette russe', fond: ['#2f6a3a', '#173a20'], regle: "Six trous, une *balle*. Tire sur toi ou *vise* un pote. Raté ? Deux coups pour toi. Chaque mort boit un *shot*.",
    dessin(p, t) { // un revolver, qui crache de temps en temps
      const a = Math.floor(t * 6) % 9, M = '#5a5862', F = '#3b3a42'; if (a < 2) p(`M92 35 L${100 - a * 3} 22 L97 33 L${108 - a * 4} 38 L96 41 L${99 - a * 2} 52 L91 41Z`, J, 2);
      p('M38 30 L92 30 L92 41 L38 41Z', M); p('M85 25 L90 25 L90 30 L85 30Z', F, 2); p('M20 22 L29 17 L32 29 L22 31Z', F, 2); p('M22 28 L44 26 L48 52 L24 56Z', F);
      p('M29 30 Q40 25 51 30 L51 50 Q40 55 29 50Z', '#77767e'); p('M34 31 L34 49 M40 30 L40 51 M46 31 L46 49', null, 2); p('M23 52 L42 52 L36 88 Q26 95 13 88Z', '#7a4220'); p('M22 64 L36 62 M20 74 L34 72', null, 2); p('M42 54 Q52 70 36 70', null, 4); p('M40 54 L37 63', null, 3.5);
      p(`M66 ${58 + (a % 3) * 6} q4 8 0 11 q-4 -3 0 -11Z`, R, 2);
    },
  },
];
export const jeu = (id) => JEUX.find((j) => j.id === id) ?? null;
