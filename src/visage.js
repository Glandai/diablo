// Le visage est dessiné au trait lisse, en haute définition, puis projeté sur la tête.
// Le pixel n'arrive qu'à la toute fin, dans le rendu.
const L = 56, H = 52, ECH = 16;
export const VISAGE = { w: L * ECH, h: H * ECH, x0: -0.126, y1: 0.883, texel: 0.0045 / ECH };
const NOIR = '#120806', OMBRE = '#741318', PLI = '#520d10', JAUNE = '#f2c140', JAUNE2 = '#b06a1c', OS = '#efdfb6', OR = '#eeaa24', GORGE = '#2c0309', LANGUE = '#9c1a24';

const chemin = (x, d, c) => { x.fillStyle = c; x.fill(new Path2D(d)); };
const trait = (x, d, c, l) => { x.strokeStyle = c; x.lineWidth = l; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(d)); };

function cote(x, s, { ouvert, regard, sourcil }) {
  x.save();
  if (s > 0) { x.translate(55, 0); x.scale(-1, 1); }
  // orbite creusée et pommette
  chemin(x, 'M2 15 Q12 12 25 19 Q27 24 22 28.5 Q13 32 6 27.5 Q2 22 2 15Z', OMBRE);
  chemin(x, 'M1 25 Q8 30 16.5 39.5 Q8 37.5 3.5 33.5Z', OMBRE);
  trait(x, 'M8 30.3 Q15 32.3 21 29.2', PLI, 0.7);
  trait(x, 'M22.5 33.5 Q18.6 35.6 17.6 39', PLI, 0.8);
  // œil
  x.save(); x.translate(0, 22.2); x.scale(1, Math.max(0.04, ouvert)); x.translate(0, -22.2);
  const oeil = 'M4.6 16.6 Q14 17 23.4 22.2 Q21.5 27 14.5 27.2 Q6.5 26.4 4.6 16.6Z';
  if (ouvert > 0.1) {
    chemin(x, oeil, JAUNE); x.save(); x.clip(new Path2D(oeil));
    chemin(x, 'M2 14 L26 20 L26 24.6 Q14 19 2 19.6Z', JAUNE2);
    // pupille entaillée, comme dans les dessins animés des années 30
    const px = 15.4 + regard * -s, py = 22.4; x.fillStyle = NOIR; x.beginPath(); x.ellipse(px, py, 3.1, 4.5, 0, 0, 7); x.fill();
    x.fillStyle = JAUNE; x.beginPath(); x.moveTo(px - 0.4, py + 0.6); x.lineTo(px + 5, py - 4.4); x.lineTo(px + 5.4, py - 0.2); x.fill(); x.restore();
    trait(x, oeil, NOIR, 0.8);
  }
  x.restore();
  const yl = 22.2 - 5.4 * ouvert, yi = 22.2 + 0.2;
  chemin(x, `M2.6 ${yl - 1.2} Q13 ${yl - 0.8} 25.4 ${yi - 0.6} L23.6 ${yi + 0.9} Q13 ${yl + 2.6} 4.2 ${yl + 1.5}Z`, NOIR);
  // sourcil : une lame
  x.translate(14, 14 + sourcil[0]); x.rotate(sourcil[1]); x.translate(-14, -14);
  chemin(x, 'M1.6 10.6 Q10 5.8 17.5 10.6 L26.2 18.4 L23.4 20 Q16 14.8 9.5 12.8 Q5 11.4 1.6 10.6Z', NOIR);
  x.restore();
}

const dents = (x, y0, pas, n, x0, h, c) => { x.fillStyle = c; for (let i = 0; i < n; i++) { x.beginPath(); x.moveTo(x0 + i * pas, y0(i)); x.lineTo(x0 + (i + 1) * pas, y0(i + 1)); x.lineTo(x0 + (i + 0.5) * pas, y0(i + 0.5) + h); x.fill(); } };
const BOUCHES = {
  sourire(x) {
    chemin(x, 'M16 40.2 Q28 44.4 39.4 35.6 Q32 43.6 27 44 Q20 43.6 16 40.2Z', NOIR); trait(x, 'M16 40.2 Q28 44.2 39.4 35.8', NOIR, 0.7);
    chemin(x, 'M33 40.6 L35.6 38.8 L35.2 42.4Z', OS); trait(x, 'M38.4 33.4 Q41 35.8 39.4 38.8', PLI, 0.9); trait(x, 'M23.5 47 Q28 48.2 32.5 46.6', OMBRE, 0.9);
  },
  rictus(x) {
    const f = 'M13.8 36.8 Q28 42.2 42.2 35 Q40.6 43.6 30 46.2 Q18.6 45.4 13.8 36.8Z'; chemin(x, f, OS); x.save(); x.clip(new Path2D(f));
    for (let i = 0; i < 10; i++) trait(x, `M${15.5 + i * 2.9} 34 L${16.6 + i * 2.6} 48`, NOIR, 0.55);
    trait(x, 'M13 39.4 Q28 45.4 43 37.6', NOIR, 0.7); chemin(x, 'M32.9 39.6 L35.5 38.8 L34.8 42 L32.4 42.8Z', OR); x.restore();
    trait(x, f, NOIR, 1.2); trait(x, 'M12.4 34.6 Q11.8 37.2 13.6 39.2', PLI, 0.9); trait(x, 'M43.4 32.8 Q44.2 35.4 42.6 37.4', PLI, 0.9);
  },
  moue(x) { chemin(x, 'M18.5 43 Q28 37.8 37 41.6 Q28 40.6 18.5 43Z', NOIR); trait(x, 'M18.5 43 Q28 38.6 37 41.6', NOIR, 0.8); trait(x, 'M23.5 45.8 Q28 44.8 32 45.6', OMBRE, 1); },
  petite(x) {
    const f = 'M19 38.4 Q28 40.4 37.4 37.2 Q35.6 44.6 28 45.4 Q20.8 44.4 19 38.4Z'; chemin(x, f, GORGE); x.save(); x.clip(new Path2D(f));
    chemin(x, 'M18 37 L39 36 L38 40 Q28 42.4 19 40.6Z', OS); for (let i = 0; i < 6; i++) trait(x, `M${21 + i * 2.9} 37 L${21.2 + i * 2.8} 43`, GORGE, 0.4); x.restore(); trait(x, f, NOIR, 1);
  },
  grande(x) {
    x.save(); x.translate(0, 34); x.scale(1, 0.84); x.translate(0, -34);
    const f = 'M13.6 35.6 Q28 40.4 42.6 33.8 Q42 46.4 29.4 49.6 Q16 47.8 13.6 35.6Z'; chemin(x, f, GORGE); x.save(); x.clip(new Path2D(f));
    chemin(x, 'M19 50 Q28 41.4 39 48.6 L36 52 L20 52Z', LANGUE);
    dents(x, (i) => 36 + Math.sin((i / 8) * 3.14) * 2 - i * 0.22, 3.6, 8, 14, 4.4, OS); dents(x, (i) => 47.6 + Math.sin((i / 6) * 3.14) * 2.4, 3.2, 6, 18.5, -3.2, OS);
    x.restore(); trait(x, f, NOIR, 1.2); trait(x, 'M12 33.2 Q11 36 13 38.6', PLI, 0.9); trait(x, 'M44 31.4 Q45 34.4 43.2 37', PLI, 0.9); x.restore();
  },
};

const cache = new Map();
export function visage({ ouvert = 1, regard = 0, sourcilG = [0, 0], sourcilD = [0, 0], bouche = 'sourire', cligne = false }) {
  const o = cligne ? 0 : ouvert, cle = [o, regard, sourcilG, sourcilD, bouche].join();
  if (cache.has(cle)) return cache.get(cle);
  const c = document.createElement('canvas'); c.width = VISAGE.w; c.height = VISAGE.h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.scale(ECH, ECH);
  cote(x, -1, { ouvert: o, regard, sourcil: sourcilG }); cote(x, 1, { ouvert: o, regard, sourcil: [sourcilD[0], sourcilD[1]] });
  trait(x, 'M26.6 11.5 Q27.6 14 26.9 17.4', PLI, 0.9); trait(x, 'M30 12.4 Q29.2 14.6 29.8 17', PLI, 0.8);
  chemin(x, 'M30.4 20 Q31.4 27 33.8 32.6 Q34 35.8 30.6 36 Q27.6 37 25 35.8 Q29.6 34.6 29.6 30Z', OMBRE);
  chemin(x, 'M23.4 34.4 Q25 33.4 26 35 Q24.6 36 23.4 34.4Z', NOIR); chemin(x, 'M30.4 35 Q31.4 33.4 33 34.4 Q32 36 30.4 35Z', NOIR);
  BOUCHES[bouche](x);
  const d = x.getImageData(0, 0, c.width, c.height); cache.set(cle, d); return d;
}
