// Les rôles de la soirée. `vrai` : la carte du loup-garou d'origine ; `court` : l'explication écrite sur la carte.
// `dessin` : voir jeux.js (case de 100 × 100).
const N = '#120806', OS = '#f0deb6', OSO = '#c9a877', R = '#cf2a1e', RO = '#7c1216', J = '#eeaa24', O = '#e2691d', S = '#3c1514', G = '#57413b';
const rond = (x, y, r) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
export const ROLES = {
  agresseur: { nom: 'Agresseur', vrai: "Loup-garou", fond: [R, RO], court: "Chaque soir, il tue quelqu'un. Il fait ça bien.",
    dessin(p, t) { const c = [0, 0, 6, 10, 3, 0][Math.floor(t * 6) % 6]; p(`M${4 + c} 46 L${34 + c} 42 L${34 + c} 72 L${4 + c} 76Z`, S); p(`M${32 + c} 36 Q${62 + c} 26 ${76 + c} 36 L${80 + c} 70 Q${70 + c} 84 ${34 + c} 78Z`, OS); p(`M${54 + c} 47 L${78 + c} 46 M${54 + c} 57 L${79 + c} 57 M${54 + c} 67 L${79 + c} 67`, null, 3.5); p(`M${70 + c} 36 L${84 + c} 36 L${86 + c} 72 L${72 + c} 72Z`, G); } },
  fetard: { nom: 'Fêtard', vrai: "Simple villageois", fond: ['#e2691d', '#a8460f'], court: "Aucun pouvoir. Il vote. Comme dans la vraie vie.",
    dessin(p, t) { const c = Math.sin(t * 3) * 3; p('M26 18 L74 18 L66 86 L34 86Z', OS); p(`M28.5 ${40 + c} L71.5 ${40 - c} L66.5 83 L33.5 83Z`, J, 3); p(rond(44, 60, 4), OS, 2.5); p(rond(56, 70, 3), OS, 2.5); p(rond(54, 52, 3), OS, 2.5); p('M60 30 L78 4', null, 6); } },
  dj: { nom: 'DJ', vrai: "Voyante", fond: ['#5a2a24', '#37150f'], court: "Chaque soir, il voit la carte de quelqu'un.",
    dessin(p, t) { const a = Math.floor(t * 8) * 0.5; p(rond(48, 52, 38), '#2a1d1c'); p(rond(48, 52, 26), null, 2); p(rond(48, 52, 13), R); p(rond(48, 52, 3), N, 0); p(`M${48 + Math.cos(a) * 20} ${52 + Math.sin(a) * 20} L${48 + Math.cos(a) * 34} ${52 + Math.sin(a) * 34}`, OS, 0); p('M88 8 L88 34 L64 58', null, 8); p('M60 54 L70 64 L62 70 L54 60Z', OS, 3); } },
  barman: { nom: 'Barman', vrai: "Sorcière", fond: ['#8a3d0b', '#54220a'], court: "Un verre qui sauve. Un verre qui tue.",
    dessin(p, t) { const c = Math.sin(t * 4) * 2; p(`M8 22 L46 22 L29 50 L29 80 L40 86 L16 86 L25 80 L25 50Z`, OS); p('M14 29 L40 29 L27 48Z', J, 2.5); p('M54 22 L92 22 L75 50 L75 80 L86 86 L62 86 L71 80 L71 50Z', OS); p('M60 29 L86 29 L73 48Z', '#5d7a2c', 2.5); p(rond(73, 12 + c, 7), OS, 3); p(rond(70.5, 12 + c, 1.6), N, 0); p(rond(75.5, 12 + c, 1.6), N, 0); } },
  videur: { nom: 'Videur', vrai: "Chasseur", fond: [S, '#210a0a'], court: "S'il crève, il emporte quelqu'un. Par principe.",
    dessin(p) { p('M8 96 Q10 62 36 58 L64 58 Q90 62 92 96Z', '#2a1d1c'); p('M42 58 L58 58 L54 78 L50 84 L46 78Z', OS, 3); p('M30 18 Q50 2 70 18 L70 46 Q62 64 50 64 Q38 64 30 46Z', O); p('M28 28 L72 28 L68 42 L54 42 L50 34 L46 42 L32 42Z', N, 3); p('M42 53 L58 51', null, 4); } },
  organisateur: { nom: 'Organisateur', vrai: "Cupidon", fond: ['#9c1a24', '#5e0e16'], court: "Il lie deux joueurs. L'un crève, l'autre aussi.",
    dessin(p, t) { const k = 1 + [0, 0.06, 0, 0.1, 0, 0][Math.floor(t * 6) % 6], q = (x, y) => `${50 + (x - 50) * k} ${50 + (y - 50) * k}`; p(`M${q(50, 90)} C${q(4, 58)} ${q(6, 16)} ${q(32, 16)} C${q(42, 16)} ${q(50, 26)} ${q(50, 32)} C${q(50, 26)} ${q(58, 16)} ${q(68, 16)} C${q(94, 16)} ${q(96, 58)} ${q(50, 90)}Z`, R); p('M53 30 L42 48 L56 56 L46 76', null, 5); p('M18 34 Q20 24 30 24', OS, 0); } },
  sam: { nom: 'Sam', vrai: "Petite fille", fond: ['#c96512', '#8a3d0b'], court: "Il boit pas, il voit tout. Peut espionner les Agresseurs.",
    dessin(p, t) { const r = [0, 0, 5, 5, 0, -5, -5, 0][Math.floor(t * 2) % 8]; p('M10 30 L62 30 L56 88 L16 88Z', OS); p('M14 46 L58 46 L54 85 L18 85Z', '#e9cf9a', 2.5); p('M18 60 Q36 42 54 60 Q36 76 18 60Z', '#fff3d2', 3); p(rond(36 + r, 60, 6), N, 0); p(rond(78, 26, 13), null, 6); p('M78 39 L78 78 M78 66 L90 66 M78 76 L88 76', null, 6); } },
  sado: { nom: 'Sadomaso', vrai: "Ange", fond: ['#2a1d1c', '#120806'], court: "Tué au premier tour, il gagne. Chacun son truc.",
    dessin(p, t) { const c = Math.sin(t * 3) * 4; p('M24 24 Q50 2 76 24 L76 58 Q68 84 50 84 Q32 84 24 58Z', S); p('M30 36 L46 40 L44 48 L32 45Z', OS, 3); p('M70 36 L54 40 L56 48 L68 45Z', OS, 3); p(rond(50, 66, 8), R); p('M24 62 L42 65 M58 65 L76 62', null, 5); p(`M84 94 Q${96 + c} 70 86 54 Q${78 - c} 40 92 22`, null, 5); } },
  larpeur: { nom: 'Larpeur', vrai: "Voleur", fond: ['#5d4a1c', '#3a2c0e'], court: "Au début, il vole une carte parmi deux. Puis il arrête.",
    dessin(p, t) { const c = Math.sin(t * 2) * 3; p(`M8 ${20 + c} Q30 ${30 + c} 54 ${20 + c} L50 ${56 + c} Q42 ${72 + c} 31 ${74 + c} Q16 ${70 + c} 11 ${56 + c}Z`, OS); p(`M17 ${40 + c} Q23 ${34 + c} 28 ${41 + c} M35 ${41 + c} Q41 ${34 + c} 47 ${40 + c} M19 ${54 + c} Q31 ${66 + c} 43 ${54 + c}`, null, 4); p(`M46 ${38 - c} Q70 ${46 - c} 92 ${38 - c} L88 ${74 - c} Q80 ${90 - c} 69 ${92 - c} Q54 ${88 - c} 49 ${74 - c}Z`, R); p(`M55 ${58 - c} L66 ${62 - c} M83 ${58 - c} L72 ${62 - c} M57 ${80 - c} Q69 ${68 - c} 81 ${80 - c}`, null, 4); } },
  secu: { nom: 'Agent de sécu', vrai: "Salvateur", fond: [G, '#3a2a26'], court: "Chaque soir, il protège quelqu'un.",
    dessin(p, t) { p('M6 14 L94 14 L94 72 L6 72Z', '#2a1d1c'); p('M13 21 L48 21 L48 41 L13 41Z', OSO, 2.5); p('M52 21 L87 21 L87 41 L52 41Z', OS, 2.5); p('M13 45 L48 45 L48 65 L13 65Z', OS, 2.5); p('M52 45 L87 45 L87 65 L52 65Z', OSO, 2.5); p('M28 41 L28 33 Q31 27 34 33 L34 41Z', N, 0); p('M66 65 L66 55 Q70 49 74 55 L74 65Z', N, 0); if (Math.floor(t * 2) % 2) p(rond(80, 27, 3), R, 0); p('M40 72 L60 72 L66 90 L34 90Z', G); } },
  vip: { nom: 'VIP', vrai: "Capitaine", fond: ['#c98a12', '#8a5a08'], court: "Président élu le matin. Son vote compte double.",
    dessin(p, t) { const k = 1 + [0, 0.05, 0, 0.08, 0, 0][Math.floor(t * 5) % 6]; let d = ''; for (let i = 0; i < 10; i++) { const a = -1.57 + i * 0.6283, r = (i % 2 ? 20 : 42) * k; d += `${i ? 'L' : 'M'}${50 + Math.cos(a) * r} ${54 + Math.sin(a) * r}`; } p(d + 'Z', OS, 5); p('M38 52 L50 66 L63 42', null, 6); } },
};
// L'ordre du menu de choix. Agresseur et Fêtard sont toujours là ; le VIP n'est pas distribué, il est élu.
export const ORDRE = ['agresseur', 'fetard', 'dj', 'barman', 'videur', 'secu', 'organisateur', 'sam', 'sado', 'larpeur', 'vip'];
export const SPECIAUX = ['dj', 'barman', 'videur', 'secu', 'organisateur', 'sam', 'sado', 'larpeur'];
const L = (r) => ({ fetard: 'un Fêtard', agresseur: 'un Agresseur', organisateur: "l'Organisateur", secu: "l'Agent de sécu", sam: 'Sam' })[r] ?? 'le ' + ROLES[r].nom;
export const le = L;
