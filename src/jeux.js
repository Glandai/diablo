// Les mini-jeux. Ajouter une carte = ajouter une ligne ici.
//   id      : identifiant envoyé aux autres téléphones
//   nom     : écrit sur la carte
//   regle   : dite quand la carte est choisie (*mot* : crié)
//   fond    : [couleur, ombre] de l'illustration
//   dessin  : l'illustration, dans une case de 100 × 100 ; p(tracé, couleur) peint et cerne d'encre, t = secondes
//   pret    : true quand le jeu se joue vraiment ; sinon la carte porte le tampon « Bientôt »
const N = '#120806', OS = '#f0deb6', OSO = '#c9a877', R = '#cf2a1e', RO = '#7c1216', J = '#eeaa24', O = '#e2691d', S = '#3c1514';
export const JEUX = [
  {
    id: 'mouchard', nom: 'Le mouchard', fond: ['#7c1216', '#520b10'], regle: "L'un de vous est une *balance*. Trouvez cette ordure.",
    dessin(p, t) { // un œil qui guette par une serrure
      p('M50 8 C72 8 84 24 82 41 C81 53 74 60 67 65 L76 94 L24 94 L33 65 C26 60 19 53 18 41 C16 24 28 8 50 8Z', S); p('M22 42 Q50 16 78 42 Q50 66 22 42Z', OS);
      const r = [0, 0, 7, 7, 7, 0, -7, -7][Math.floor(t * 1.6) % 8]; p(`M${38 + r} 41 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0Z`, R); p(`M${46 + r} 41 a4 6 0 1 0 8 0 a4 6 0 1 0 -8 0Z`, N, 0);
    },
  },
  {
    id: 'bombe', nom: 'La bombe', fond: ['#c96512', '#8a3d0b'], regle: "Refile cette *merde* avant qu'elle te pète à la gueule.",
    dessin(p, t) {
      p('M60 26 Q66 8 84 16', null, 4); p('M16 60 a33 33 0 1 0 66 0 a33 33 0 1 0 -66 0Z', '#2a1d1c'); p('M48 24 L66 30 L62 42 L43 36Z', '#57413b'); p('M26 52 Q30 38 42 35 Q33 44 32 56Z', OS, 0);
      const k = 1 + 0.25 * (Math.floor(t * 8) % 2), e = (a, r) => `${84 + Math.cos(a) * r * k} ${17 + Math.sin(a) * r * k}`; let d = ''; for (let i = 0; i < 12; i++) d += (i ? 'L' : 'M') + e(i * 0.5236, i % 2 ? 5 : 13); p(d + 'Z', J);
    },
  },
  {
    id: 'proces', nom: 'Le procès', fond: ['#5a2a24', '#37150f'], regle: "Votez pour le pire *connard*. Sans preuve, comme d'hab.",
    dessin(p, t) { // un marteau de juge qui frappe
      const c = [0, -6, -12, -12, 3, 0, 0, 0][Math.floor(t * 7) % 8]; p('M20 80 L80 80 L84 94 L16 94Z', O); p('M24 80 Q50 72 76 80Z', J);
      p(`M44 ${42 + c} L88 ${12 + c} L93 ${20 + c} L49 ${50 + c}Z`, OSO); p(`M20 ${36 + c} L46 ${20 + c} L64 ${52 + c} L38 ${68 + c}Z`, R); p(`M16 ${36 + c} L24 ${31 + c} L44 ${66 + c} L36 ${71 + c}Z`, RO); p(`M42 ${20 + c} L50 ${15 + c} L70 ${50 + c} L62 ${55 + c}Z`, RO);
    },
  },
  {
    id: 'menteur', nom: 'Le menteur', fond: ['#9c1a24', '#5e0e16'], regle: 'Deux vérités, un *bobard*. Baise-les tous.',
    dessin(p, t) { // une bouche et sa langue fourchue
      const l = Math.sin(t * 5) * 4; p('M6 42 Q26 18 42 28 Q50 33 58 28 Q74 18 94 42 Q76 74 50 74 Q24 74 6 42Z', R); p('M16 43 Q50 30 84 43 Q70 63 50 63 Q30 63 16 43Z', N, 0);
      p('M22 41 Q50 32 78 41 L72 48 L64 41 L57 48 L50 41 L43 48 L36 41 L28 48Z', OS, 2.5); p(`M42 54 Q50 49 58 54 L${59 + l} 80 L${68 + l} 95 L${52 + l} 86 L${37 + l} 95 L${44 + l} 80Z`, '#e8604a');
    },
  },
  {
    id: 'duel', nom: 'Le duel', fond: ['#eeaa24', '#b06a1c'], regle: 'Deux abrutis, un *réflexe*. Le plus mou boit.',
    dessin(p, t) { // deux poings face à face
      const c = [0, 3, 6, 9, 0, 0][Math.floor(t * 6) % 6]; if (c > 5) p('M50 8 L55 24 L68 14 L62 30 L50 34 L38 30 L32 14 L45 24Z', OS);
      for (const s of [1, -1]) { const X = (v) => 50 - s * (50 - v - c * 0.8); p(`M${X(-4)} 46 L${X(18)} 44 L${X(18)} 76 L${X(-4)} 78Z`, s > 0 ? O : S); p(`M${X(16)} 40 Q${X(38)} 34 ${X(40)} 44 L${X(41)} 72 Q${X(38)} 82 ${X(16)} 78Z`, OS); p(`M${X(28)} 51 L${X(40)} 51 M${X(28)} 60 L${X(41)} 60 M${X(28)} 69 L${X(40)} 69`, null, 3); }
    },
  },
  {
    id: 'roulette', nom: 'La roulette', fond: ['#3c1514', '#210a0a'], regle: 'La roue te *désigne*, tu fermes ta gueule et tu obéis.',
    dessin(p, t) {
      const a0 = Math.floor(t * 9) * 0.13, q = (a, r) => `${50 + Math.cos(a) * r} ${54 + Math.sin(a) * r}`; for (let i = 0; i < 8; i++) p(`M50 54 L${q(a0 + i * 0.7854, 38)} A38 38 0 0 1 ${q(a0 + (i + 1) * 0.7854, 38)}Z`, [R, OS][i % 2], 3);
      p('M42 54 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0Z', J); p('M40 6 L60 6 L50 26Z', J);
    },
  },
];
export const jeu = (id) => JEUX.find((j) => j.id === id) ?? null;
