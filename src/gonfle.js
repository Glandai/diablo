// Tout ce qui est gonflé : lettres graffiti, bulle, champ, bouton.
// Dessin vectoriel lisse ; le pixel vient seulement de la toile (pixel.js).
import { LETTRES, LOGO } from './alphabet.js';

export const C = { noir: '#120806', os: '#f0deb6', osO: '#c9a877', rouge: '#cf2a1e', rougeO: '#7c1216', jaune: '#eeaa24', encre: '#1f1010', cendre: '#3c1514' };
export const hasard = (g) => () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const graine = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };

/* ---------- Lettres ---------- */
// Écriture à la main, au trait encré. `e` : épaisseur du trait, en unités de l'alphabet.
const R = 2.5;
export const STYLES = {
  logo: { clair: C.rouge, ombre: C.rougeO, reflet: '#ffd9ae', bord: 2.1, halo: 1.35, teinteHalo: C.os },
  bouton: { e: 1.75, clair: C.noir },
  boutonVide: { e: 1.75, clair: '#804038', ombre: '#57241f' },
  saisie: { e: 1.5, clair: C.os, ombre: '#b08a5e' },
  invite: { e: 1.35, clair: '#93655a' },
  texte: { e: 1.3, clair: C.noir },
  fort: { e: 1.75, clair: '#c4231a', ombre: '#7c1216', bord: 0.62 },
  rouge: { e: 1.6, clair: '#c4231a' },
  chute: { e: 1.45, clair: '#fff3d2' },
  chuteFort: { e: 1.8, clair: '#ffc83a', ombre: '#c96512', bord: 0.7 },
};
const sprites = new Map();
// Arrondit les coins doux, garde les angles francs.
function souple(pts) {
  const p = new Path2D(); p.moveTo(...pts[0]);
  if (pts.length === 2 && pts[0][0] === pts[1][0] && pts[0][1] === pts[1][1]) { p.lineTo(pts[0][0] + 0.01, pts[0][1]); return p; }
  for (let i = 1; i < pts.length; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]]; if (!c) { p.lineTo(...b); break; }
    const u = Math.atan2(b[1] - a[1], b[0] - a[0]), v = Math.atan2(c[1] - b[1], c[0] - b[0]); let d = Math.abs(u - v); if (d > Math.PI) d = 2 * Math.PI - d;
    if (d > 1.42) { p.lineTo(...b); continue; }
    const f = (q) => { const l = Math.hypot(q[0] - b[0], q[1] - b[1]), k = Math.min(0.5, 2 / l); return [b[0] + (q[0] - b[0]) * k, b[1] + (q[1] - b[1]) * k]; };
    p.lineTo(...f(a)); p.quadraticCurveTo(...b, ...f(c));
  }
  return p;
}
function sprite(car, nom, taille) {
  const cle = `${car}|${nom}|${taille}`; let r = sprites.get(cle); if (r) return r;
  if (sprites.size > 900) sprites.clear();
  const s = STYLES[nom], L = LETTRES[car.toUpperCase()], u = taille * 0.104, ux = u * 0.9, m = u * 4.4 + 2;
  let av;
  if (L) av = (L.l - 1) * ux + u * (s.e + 0.62); else if (car === ' ') av = u * 2.9; else { mesure.font = `${taille * 0.86}px system-ui, sans-serif`; av = mesure.measureText(car).width + u * 0.5; }
  const l = av + m * 2, h = u * 10 + m * 1.6, base = m + u * 7.6, q = hasard(graine(car + Math.round(taille)));
  // on mesure beaucoup de tailles avant de choisir : la lettre n'est dessinée qu'à sa première pose
  const faire = () => {
    const traits = L && L.t.map((t) => souple(t.map(([x, y], i) => [x * ux + (i && L.l > 2 ? (q() - 0.5) * u * 0.34 : 0), (y - 7) * u + (L.l > 2 ? (q() - 0.5) * u * 0.3 : 0)])));
    const ecrit = (x, c, plus = 0, dx = 0, dy = 0) => {
      x.save(); x.translate(m + u * (s.e + 0.62) / 2 + dx, base + dy); x.strokeStyle = x.fillStyle = c; x.lineCap = x.lineJoin = 'round'; x.lineWidth = u * (s.e + plus * 2);
      if (traits) for (const t of traits) x.stroke(t); else { x.font = `${taille * 0.86}px system-ui, sans-serif`; x.fillText(car, -u * 0.5, 0); }
      x.restore();
    };
    return couches(l, h, s, ecrit, u);
  };
  r = { av, m, l, h, base, faire }; sprites.set(cle, r); return r;
}
const mesure = document.createElement('canvas').getContext('2d');
// Couches d'une lettre : halo, contour noir, puis l'encre avec son ombre et son reflet.
function couches(l, h, s, ecrit, u) {
  const neuve = () => { const c = document.createElement('canvas'); c.width = Math.ceil(l * R); c.height = Math.ceil(h * R); const x = c.getContext('2d'); x.scale(R, R); return [c, x]; }, r = {};
  if (s.halo) { const [c, x] = neuve(); ecrit(x, s.teinteHalo, s.bord + s.halo); r.halo = c; }
  if (s.bord) { const [c, x] = neuve(); ecrit(x, C.noir, s.bord); r.bord = c; }
  const [c, x] = neuve(); ecrit(x, s.ombre || s.clair);
  if (s.ombre) { x.globalCompositeOperation = 'source-atop'; ecrit(x, s.clair, 0, -u * 0.2, -u * 0.42); }
  if (s.reflet) {
    const [c2, y] = neuve(); ecrit(y, s.reflet, -0.75); y.globalCompositeOperation = 'destination-out'; ecrit(y, '#000', -0.35, u * 0.95, u * 0.8); y.fillRect(0, h * 0.5, l, h);
    x.drawImage(c2, 0, 0, l, h);
  }
  r.plein = c; return r;
}
const pose = (x, g, quoi) => { if (g.s.faire) { Object.assign(g.s, g.s.faire()); g.s.faire = null; } const im = g.s[quoi]; if (!im) return; x.save(); x.translate(g.x + g.s.av / 2 + (g.ox || 0), g.y + (g.oy || 0)); x.rotate(g.rot || 0); const k = g.k ?? 1; x.scale(k, k); x.drawImage(im, -g.s.av / 2 - g.s.m, -g.s.base, g.s.l, g.s.h); x.restore(); };
// Chaque lettre recouvre un peu la précédente, contour compris.
export const enchainer = (x, L) => { for (const g of L) { pose(x, g, 'bord'); pose(x, g, 'plein'); } };

// Un mot aux lettres serrées, de tailles et d'angles inégaux.
export function mot(texte, nom, taille, { serre = 0, ecart = 0.1, angle = 0.05 } = {}) {
  let X = 0; const L = [];
  [...texte].forEach((car, i) => {
    const r = hasard(graine(texte.slice(0, i) + car) + i * 77), t = Math.round(taille * (1 + (r() - 0.5) * 2 * ecart)), s = sprite(car, nom, t);
    L.push({ s, x: X, y: (r() - 0.5) * taille * ecart * 0.5, rot: (r() - 0.5) * 2 * angle, i }); X += s.av - t * serre;
  });
  return { L, l: X };
}
const flotter = (L, t, amp) => L.forEach((g, i) => { g.oy = Math.sin(t * 2.2 + i * 0.9) * amp; g.rot = (g.r0 ??= g.rot || 0) + Math.sin(t * 1.7 + i * 1.3) * 0.018; });

/* ---------- Formes gonflées ---------- */
const points = (cx, cy, a, b, t, g, { n = 3.4, bosse = 2.2, vie = 1, N = 72, de = 0, a2 = 6.2832 } = {}) => {
  const P = [];
  for (let i = 0; i <= N; i++) {
    const q = de + ((a2 - de) * i) / N, c = Math.cos(q), s = Math.sin(q), r = (Math.abs(c) ** n + Math.abs(s) ** n) ** (-1 / n);
    const d = bosse * (Math.sin(q * 3 + g) * 0.7 + Math.sin(q * 5 - g * 2) * 0.6) + vie * Math.sin(q * 2 + t * 1.6 + g) + vie * 0.7 * Math.sin(q * 4 - t * 2.1);
    P.push([cx + c * r * (a + d), cy + s * r * (b + d * 0.8)]);
  }
  return P;
};
const trace = (P, ferme = true) => { const p = new Path2D(); const n = P.length - (ferme ? 1 : 0); const mi = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let s = ferme ? mi(P[n - 1], P[0]) : P[0]; p.moveTo(...s); for (let i = 0; i < n - (ferme ? 0 : 1); i++) p.quadraticCurveTo(...P[i], ...mi(P[i], P[(i + 1) % P.length === n && ferme ? 0 : i + 1])); if (ferme) p.closePath(); return p; };

export function coussin(x, cx, cy, a, b, t, g, { clair, ombre, reflet, cerne, queue, epais = 4.5, relief = 5 }) {
  const f = trace(points(cx, cy, a, b, t, g)); const corps = new Path2D(); corps.addPath(f); if (queue) corps.addPath(queue);
  x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = C.noir;
  x.save(); x.translate(0, relief); x.lineWidth = epais * 2; x.stroke(corps); x.fill(corps); x.restore();
  if (cerne) { x.strokeStyle = cerne; x.lineWidth = epais * 2 + 5; x.stroke(corps); }
  x.strokeStyle = C.noir; x.lineWidth = epais * 2; x.stroke(corps);
  x.fillStyle = ombre; x.fill(f); if (queue) x.fill(queue);
  x.save(); x.clip(f); x.translate(-2, -b * 0.2); x.fillStyle = clair; x.fill(f); x.restore();
  if (queue) { x.save(); x.clip(queue); x.fillStyle = ombre; x.fill(queue); x.restore(); }
  if (reflet) {
    const o = { bosse: 2.2, vie: 1, N: 14 }; x.strokeStyle = reflet; x.lineCap = 'round';
    x.lineWidth = Math.max(3, b * 0.12); x.stroke(trace(points(cx, cy, a - 9, b - 8, t, g, { ...o, de: 3.35, a2: 4.05 }), false));
    x.stroke(trace(points(cx, cy, a - 9, b - 8, t, g, { ...o, de: 4.2, a2: 4.24, N: 2 }), false));
  }
}

/* ---------- Logo ---------- */
let logoPret = null;
function lettresLogo(k) {
  if (logoPret?.k === k) return logoPret;
  const s = STYLES.logo, u = k * 2.1;
  const L = LOGO.map((o) => {
    const M = 14, l = (o.fleche ? 46 : 30) * k + M * 2 * k, h = 62 * k + M * k, ox = M * k, oy = (M + 8) * k;
    // trait à épaisseur variable : une suite de ronds très serrés
    const ronds = []; const suite = (pts) => { for (let i = 0; i < pts.length - 1; i++) {
      const P = (j) => pts[Math.max(0, Math.min(pts.length - 1, j))], [a, b2, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], n = Math.ceil(Math.hypot(c[0] - b2[0], c[1] - b2[1]) * 2.2);
      for (let q = 0; q <= n; q++) { const t = q / n, v = [0, 1, 2].map((z) => { const m1 = (c[z] - a[z]) * 0.42, m2 = (d[z] - b2[z]) * 0.42, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b2[z] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * c[z] + (t3 - t2) * m2; }); ronds.push([v[0], v[1], Math.max(0.4, v[2])]); }
    } };
    o.t.forEach(suite); for (const [x, y0, y1, r] of o.g) suite([[x, y0, r * 1.5], [x, (y0 + y1) / 2, r * 0.85], [x, y1, r * 1.25]]);
    const ecrit = (x, c, plus = 0, dx = 0, dy = 0) => {
      x.save(); x.translate(ox + dx, oy + dy); x.fillStyle = x.strokeStyle = c; x.beginPath();
      for (const [X, Y, r] of ronds) { const q = r * k * 1.06 + plus * k; if (q > 0.2) { x.moveTo(X * k + q, Y * k); x.arc(X * k, Y * k, q, 0, 6.2832); } } x.fill();
      if (o.fleche) { const p = new Path2D(); o.fleche.forEach(([X, Y], i) => p[i ? 'lineTo' : 'moveTo'](X * k, Y * k)); p.closePath(); x.fill(p); if (plus > 0) { x.lineJoin = 'round'; x.lineWidth = plus * 2 * k; x.stroke(p); } }
      x.restore();
    };
    return { s: { av: l - M * 2 * k, m: M * k, l, h, base: oy + 34 * k, ...couches(l, h, s, ecrit, u) }, x: o.dx * k, y: (o.dy + 34) * k };
  });
  return (logoPret = { k, L });
}
export function logo(x, l, h, t) {
  const k = Math.round(Math.min((l - 22) / 173, (h - 10) / 60) * 100) / 100, { L } = lettresLogo(k), x0 = (l - 171 * k) / 2 + 1.5 * k, y0 = (h - 60 * k) / 2 + 14 * k;
  const P = L.map((g, i) => ({ s: g.s, x: g.x + x0, y: g.y + y0, oy: Math.sin(t * 2.2 + i * 0.9) * 1.8, rot: Math.sin(t * 1.7 + i * 1.3) * 0.022, k: 1 + Math.sin(t * 2.6 + i * 2.1) * 0.012 }));
  for (const g of P) pose(x, g, 'halo'); enchainer(x, P);
}

/* ---------- Bulle de parole ---------- */
// Les mots entre *étoiles* sont criés : plus gros, en rouge.
function composer(texte, lmax, hmax, [maigre, gras] = ['texte', 'fort'], plancher = 15, max = 3, depart = 36, gros = 1.28, inter = 1.1) {
  let dedans = false; const mots = texte.replaceAll('« ', '«').replaceAll(' »', '»').split(' ').map((m) => { const n = m.split('*').length - 1, fort = dedans || n > 0; if (n % 2) dedans = !dedans; return { fort, m: m.replaceAll('*', '') }; });
  for (let T = depart; ; T--) {
    const W = mots.map(({ fort, m }, i) => mot(m, fort ? gras : maigre, fort ? T * gros : T * [1, 0.9, 1.07, 0.95][(i + m.length) % 4], fort ? { ecart: 0.1, angle: 0.06 } : { ecart: 0.06, angle: 0.035 }));
    const esp = T * 0.26, total = W.reduce((s, w) => s + w.l + esp, 0);
    for (let nl = 1; nl <= max; nl++) {
      const cible = total / nl, lignes = [[]]; let X = 0;
      W.forEach((w, i) => { if (X && X + w.l / 2 > cible && !/^[?!:;]/.test(mots[i].m) && lignes.length < nl) { lignes.push([]); X = 0; } lignes.at(-1).push({ w, fort: mots[i].fort }); X += w.l + esp; });
      const larg = lignes.map((L) => L.reduce((s, q) => s + q.w.l + esp, -esp)), ht = lignes.length * T * inter;
      if ((Math.max(...larg) <= lmax && ht <= hmax) || (T <= plancher && nl === max)) {
        const out = []; let y = -ht / 2 + T * 0.93;
        lignes.forEach((L, k) => { let X2 = -larg[k] / 2; for (const { w } of L) { for (const g of w.L) out.push({ ...g, x: X2 + g.x, y: y + g.y }); X2 += w.l + esp; } y += T * inter; });
        return { L: out, l: Math.max(...larg), h: ht };
      }
    }
  }
}
export function preparerBulle(texte, l, h, lignes = 3) { return composer(texte, l - 64, h - 54, undefined, lignes > 3 ? 10 : 15, lignes); }
// Une blague en deux temps. La question : bulle claire et une étiquette « la suite » qui trépigne. La chute : bulle rouge,
// la question reste accrochée au-dessus. Tout le reste garde la bulle claire toute simple.
export const DEBORD = 44; // la chute dépasse d'autant au-dessus de la place de la bulle
export function preparerChute(question, texte, l, h) { return { ...composer(texte, l - 64, h - 58, ['chute', 'chuteFort']), question: composer(question.replaceAll('*', ''), l - 84, 34, undefined, 11) }; }
export function suite(x, l, h, t, b) { // l'étiquette qui appelle le doigt
  const a = Math.min(Math.max(70, b.l / 2 + 22), l / 2 - 12), m = mot('La suite', 'chute', 16, { ecart: 0.08 }), A = m.l / 2 + 12, k = [0, -5, -2, 0, 0, 0][Math.floor(t * 8) % 6];
  x.save(); x.translate(Math.min(l - A - 8, l / 2 + a * 0.62), h - 15 + k); x.rotate(-0.04); const e = cadre(-A, -13, A, 13, 8, 4, t); x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = C.noir; x.lineWidth = 6;
  x.save(); x.translate(0, 3); x.stroke(e); x.fill(e); x.restore(); x.stroke(e); x.fillStyle = C.rouge; x.fill(e); enchainer(x, m.L.map((g) => ({ ...g, x: g.x - m.l / 2, y: g.y + 5.5, k: 1 }))); x.restore();
}
export function bulle(x, l, h, t, b, vus, souffle, sansQueue = false) {
  const a = Math.max(70, b.l / 2 + 22), H = Math.max(26, b.h / 2 + 11), cx = l / 2, bas = h - 24, cy = bas - H;
  x.save(); x.translate(cx, bas); x.scale(souffle, 2 - souffle > 0.4 ? souffle : 1); x.translate(-cx, -bas);
  const q = new Path2D(`M${cx - 4} ${bas - 8} Q${cx + 6} ${bas + 8} ${cx - 2 + Math.sin(t * 1.6) * 2} ${bas + 18} Q${cx + 22} ${bas + 10} ${cx + 26} ${bas - 8}Z`);
  coussin(x, cx, cy, Math.min(a, l / 2 - 12), H, t, 1.4, { clair: b.question ? C.rouge : C.os, ombre: b.question ? C.rougeO : C.osO, queue: sansQueue ? null : q, relief: 4 });
  if (b.question) { // l'étiquette de la question, un peu de travers
    const Q = b.question, A = Q.l / 2 + 14, B = Q.h / 2 + 5; x.save(); x.translate(cx, cy - H - B + 3); x.rotate(-0.022); const e = cadre(-A, -B, A, B, 8, 5, t);
    x.lineJoin = 'round'; x.strokeStyle = C.noir; x.lineWidth = 6; x.stroke(e); x.fillStyle = C.osO; x.fill(e); enchainer(x, Q.L.map((g) => ({ ...g, k: 1 }))); x.restore();
  }
  flotter(b.L, t, 0.7);
  const L = b.L.slice(0, vus).map((g, i) => ({ ...g, x: g.x + cx, y: g.y + cy - 1, k: [1.5, 1.25, 1.1][Math.floor((vus - 1 - i) / 2)] ?? 1 }));
  enchainer(x, L);
  x.restore();
}

/* ---------- Cadres dessinés à la main ---------- */
// Un rectangle tracé à main levée : les bords ondulent, les coins ne sont jamais pareils.
export function cadre(x0, y0, x1, y1, r, g, t, tremble = 1.5) {
  const q = hasard(g), P = [], v = () => { const a = q() * 6.28, f = 1.2 + q(); return (q() - 0.5) * 2 * tremble + Math.sin(t * f * 1.6 + a) * 0.5; };
  const cote = (ax, ay, bx, by) => { const n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 34)); for (let i = 0; i <= n; i++) P.push([ax + ((bx - ax) * i) / n + (ax === bx ? v() : 0), ay + ((by - ay) * i) / n + (ay === by ? v() : 0)]); };
  const coin = (cx, cy, sx, sy) => { const k = r * (0.2 + q() * 0.12); P.push([cx - sx * k, cy - sy * k]); };
  cote(x0 + r, y0, x1 - r, y0); coin(x1, y0, 1, -1); cote(x1, y0 + r, x1, y1 - r); coin(x1, y1, 1, 1);
  cote(x1 - r, y1, x0 + r, y1); coin(x0, y1, -1, 1); cote(x0, y1 - r, x0, y0 + r); coin(x0, y0, -1, -1);
  P.push(P[0]); return trace(P);
}
// Grain d'aérographe, dense en bas et clairsemé vers le haut.
const grains = new Map();
function aerographe(l, h, g) {
  const cle = `${l}|${h}|${g}`; let p = grains.get(cle); if (p) return p;
  if (grains.size > 24) grains.clear();
  p = new Path2D(); const q = hasard(g);
  for (let i = 0; i < l * 1.5; i++) { const X = q() * l, Y = h - Math.abs(q() + q() - 1) * h * 0.62, r = 0.6 + q() * 0.8; p.moveTo(X + r, Y); p.arc(X, Y, r, 0, 6.29); }
  grains.set(cle, p); return p;
}
// Le bloc : cadre à la main + tranche en relief (l'ancien style), gonflé et brillant (le nouveau).
function bloc(x, x0, y0, x1, y1, t, g, { clair, haut, grain, tranche, reflet, cerne, relief, enfonce = 0 }) {
  const r = Math.min(22, (y1 - y0) * 0.36), bas = y1 - relief;
  const fond = cadre(x0, y0 + enfonce, x1, y1, r, g, t), face = cadre(x0, y0 + enfonce, x1, bas + enfonce, r, g + 1, t);
  x.lineJoin = 'round';
  if (cerne) { x.strokeStyle = cerne; x.lineWidth = 5; x.stroke(fond); }
  x.fillStyle = C.noir; x.fill(fond); x.fill(face);
  x.fillStyle = tranche; x.fill(cadre(x0 + 5, y0 + enfonce + 12, x1 - 5, y1 - 5, r - 3, g + 2, t, 1));
  x.fillStyle = C.noir; x.fill(face);
  // l'intérieur tremble autrement que le contour : l'épaisseur du trait varie, comme au feutre
  const peau = cadre(x0 + 5.5, y0 + enfonce + 5.5, x1 - 5.5, bas + enfonce - 5, r - 4, g + 3, t, 1.7), L = x1 - x0, H = bas - y0;
  x.save(); x.clip(peau); x.fillStyle = clair; x.fill(peau);
  x.save(); x.translate(x0, y0 + enfonce); x.fillStyle = grain; x.fill(aerographe(Math.round(L), Math.round(H), g)); x.restore();
  x.fillStyle = haut; x.beginPath(); x.ellipse((x0 + x1) / 2, y0 + enfonce - H * 0.32, L * 0.62, H * 0.62, 0, 0, 6.29); x.fill();
  x.restore();
  x.strokeStyle = reflet; x.lineCap = 'round'; x.lineWidth = 4.5; const X = x0 + 20, Y = y0 + enfonce + 15;
  x.stroke(new Path2D(`M${X - 4} ${Y + 5} Q${X - 2} ${Y - 1} ${X + 6} ${Y - 1} L${X + 28} ${Y - 2}`)); x.stroke(new Path2D(`M${X + 39} ${Y - 2} L${X + 40} ${Y - 2}`));
}

/* ---------- Champ pseudo ---------- */
export function champ(x, l, h, t, { valeur, invite, actif, curseur }) {
  const cx = l / 2, cy = h / 2 - 2;
  bloc(x, 14, 12, l - 14, h - 12, t, 41, { clair: C.encre, haut: '#33201c', grain: '#5a2a24', tranche: '#4d1d18', reflet: 'rgba(240,222,182,.36)', cerne: actif ? C.jaune : C.rouge, relief: 6 });
  const nom = valeur ? 'saisie' : 'invite', max = l - 72; let T = 42, m = mot(valeur || invite, nom, T);
  while (m.l > max && T > 14) { T -= 2; m = mot(valeur || invite, nom, T); }
  flotter(m.L, t, 1); for (const g of m.L) { g.x += cx - m.l / 2; g.y += cy + T * 0.33; }
  enchainer(x, m.L);
  if (actif && Math.floor(t * 2) % 2 === 0) {
    const g = valeur && curseur > 0 ? m.L[Math.min(curseur, m.L.length) - 1] : null, X = g ? g.x + g.s.av + 2 : cx - m.l / 2 - 9;
    x.fillStyle = C.jaune; x.beginPath(); x.roundRect(X, cy - 18, 5, 34, 2.5); x.fill();
  }
}

/* ---------- Bouton jouer ---------- */
// gonfle : 0 = dégonflé (pas de pseudo), 1 = prêt. Peut dépasser 1 pendant le rebond.
export function jouer(x, l, h, t, { gonfle, appuye }) {
  const pret = gonfle > 0.4, cx = l / 2, dx = 12 * (1 - gonfle) + 14, dy = 5 * (1 - gonfle) + 11, d = appuye ? 8 : 0;
  bloc(x, dx, dy, l - dx, h - dy, t, 23, pret
    ? { clair: C.jaune, haut: '#f7c552', grain: '#c96512', tranche: '#9c3d0e', reflet: '#fff0cb', relief: 13, enfonce: d }
    : { clair: C.cendre, haut: '#4a1d1a', grain: '#5e2a24', tranche: '#25100d', reflet: 'rgba(240,222,182,.2)', relief: 8 });
  const m = mot('JOUER', pret ? 'bouton' : 'boutonVide', 52 * (0.92 + 0.08 * Math.min(gonfle, 1.2)), { ecart: 0.13, angle: 0.06 });
  flotter(m.L, t, pret ? 1.4 : 0.4); for (const g of m.L) { g.x += cx - m.l / 2; g.y += h / 2 + 12 + d - (pret ? 1 : 0); }
  for (const g of m.L) pose(x, g, 'plein');
}

/* ---------- Photo du joueur ---------- */
// Deux cornes plantées derrière le cadre, comme sur le O du logo.
function cornes(x, cx, y, ecart, b, h) {
  for (const s of [-1, 1]) {
    x.save(); x.translate(cx + s * ecart, y); x.scale(-s, 1);
    const p = new Path2D(`M${b} ${h * 0.2} C${b * 0.9} ${-h * 0.4} ${-b * 0.1} ${-h * 0.5} ${-b * 0.55} ${-h} C${-b * 1.9} ${-h * 0.6} ${-b * 1.5} ${-h * 0.15} ${-b} ${h * 0.2}Z`);
    x.lineJoin = 'round'; x.strokeStyle = C.os; x.lineWidth = b * 1.1; x.stroke(p); x.strokeStyle = C.noir; x.lineWidth = b * 0.62; x.stroke(p);
    x.fillStyle = C.rouge; x.fill(p); x.save(); x.clip(p); x.translate(b * 0.75, h * 0.12); x.fillStyle = C.rougeO; x.fill(p); x.restore(); x.restore();
  }
}
function appareil(x, cx, cy, k) {
  x.save(); x.translate(cx, cy); x.scale(k, k); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = C.noir; x.lineWidth = 3.4;
  const corps = new Path2D('M-17 -8 Q-17 -11 -14 -11 L-8.5 -11.5 L-6 -16 Q-5 -17 -3.6 -17 L4.4 -16.6 Q6 -16.5 6.6 -15 L8.6 -11 L14.5 -10.6 Q17.4 -10.4 17.2 -7.4 L16.6 9 Q16.4 12 13.4 12 L-14 12.4 Q-17 12.4 -17 9.4Z');
  x.stroke(corps); x.fillStyle = C.os; x.fill(corps); x.save(); x.clip(corps); x.fillStyle = C.osO; x.fillRect(-20, 6.5, 40, 10); x.restore();
  for (const [r, c] of [[8.2, C.noir], [5.8, C.rouge], [2.6, C.noir]]) { x.fillStyle = c; x.beginPath(); x.ellipse(0, 1, r, r * 0.97, 0, 0, 7); x.fill(); }
  x.fillStyle = C.os; x.beginPath(); x.ellipse(-2.6, -1.8, 1.5, 1.1, -0.6, 0, 7); x.fill(); x.fillStyle = C.jaune; x.beginPath(); x.ellipse(12, -6.4, 1.8, 1.6, 0, 0, 7); x.fill();
  x.restore();
}
// Le petit cadre à côté du pseudo. Vide : un appareil photo. Plein : la tête du joueur.
export function vignette(x, l, h, t, { image, appuye }) {
  const m = 22, cx = l / 2, cy = h / 2, d = appuye ? 4 : 0; x.save(); x.translate(cx, cy + d); x.rotate(-0.05 + Math.sin(t * 1.3) * 0.012); x.translate(-cx, -cy);
  cornes(x, cx, m + 4, l * 0.17, 5, 15);
  if (!image) { bloc(x, m, m, l - m, h - m, t, 61, { clair: C.cendre, haut: '#4a1d1a', grain: '#6e2c22', tranche: '#25100d', reflet: 'rgba(240,222,182,0)', cerne: C.rouge, relief: 6 - d }); appareil(x, cx, cy, 1.02 + Math.sin(t * 2.2) * 0.02); } else tirage(x, m, m, l - m, h - m, t, 61, image, 3.5, 0.09);
  x.restore();
}
// Une photo dans un cadre à la main : liseré crème, trait noir, image coupée au trait.
// `serre` : part de l'image rognée de chaque côté, pour cadrer sur la tête.
function tirage(x, x0, y0, x1, y1, t, g, image, e, serre = 0) {
  const r = Math.min(22, (y1 - y0) * 0.2), k = (n) => cadre(x0 + n, y0 + n, x1 - n, y1 - n, Math.max(3, r - n), g, t);
  x.lineJoin = 'round'; x.save(); x.translate(0, e * 0.9); x.fillStyle = C.noir; x.strokeStyle = C.noir; x.lineWidth = e; x.stroke(k(0)); x.fill(k(0)); x.restore();
  x.strokeStyle = C.noir; x.lineWidth = e; x.stroke(k(0)); x.fillStyle = C.os; x.fill(k(0)); x.fillStyle = C.noir; x.fill(k(e));
  x.save(); x.clip(k(e * 1.75)); x.imageSmoothingQuality = 'high'; if (image) { const c = image.width, s = c * serre; x.drawImage(image, s, s, c - s * 2, c - s * 2, x0, y0, x1 - x0, y1 - y0); } x.restore();
}
// Le grand cadre de l'écran photo. `flash` : 1 = blanc, 0 = rien. `guide` : l'ovale où mettre sa tête.
export function viseur(x, l, h, t, { image, flash = 0, guide }) {
  const m = 26, c = Math.min(l, h) - m * 2, x0 = (l - c) / 2, y0 = h - m * 0.6 - c, cx = l / 2;
  cornes(x, cx, y0 + 8, c * 0.2, c * 0.034, c * 0.115); tirage(x, x0, y0, x0 + c, y0 + c, t, 83, image, 6);
  if (!image) appareil(x, cx, y0 + c / 2, c / 90);
  if (guide) {
    // la tête du prisonnier : crâne large, menton étroit, oreilles, et la place des yeux, du nez et de la bouche
    const gx = x0 + c * guide.x, gy = y0 + c * guide.y, a = c * guide.rx, b = c * guide.ry, s = new Path2D(), r = new Path2D();
    s.moveTo(gx, gy - b); s.bezierCurveTo(gx + a * 0.75, gy - b, gx + a, gy - b * 0.62, gx + a, gy - b * 0.1); s.bezierCurveTo(gx + a, gy + b * 0.45, gx + a * 0.62, gy + b, gx, gy + b);
    s.bezierCurveTo(gx - a * 0.62, gy + b, gx - a, gy + b * 0.45, gx - a, gy - b * 0.1); s.bezierCurveTo(gx - a, gy - b * 0.62, gx - a * 0.75, gy - b, gx, gy - b);
    const voile = cadre(x0 + 10, y0 + 10, x0 + c - 10, y0 + c - 10, 14, 83, t); voile.addPath(s); x.fillStyle = 'rgba(18,8,6,.5)'; x.fill(voile, 'evenodd');
    for (const d of [-1, 1]) {
      r.moveTo(gx + d * a * 1.04, gy - b * 0.12); r.bezierCurveTo(gx + d * a * 1.26, gy - b * 0.28, gx + d * a * 1.24, gy + b * 0.22, gx + d * a * 0.97, gy + b * 0.2);
      r.moveTo(gx + d * a * 0.2, gy); r.quadraticCurveTo(gx + d * a * 0.42, gy - b * 0.1, gx + d * a * 0.64, gy); r.quadraticCurveTo(gx + d * a * 0.42, gy + b * 0.09, gx + d * a * 0.2, gy);
    }
    r.moveTo(gx - a * 0.12, gy + b * 0.34); r.quadraticCurveTo(gx, gy + b * 0.41, gx + a * 0.12, gy + b * 0.34);
    r.moveTo(gx - a * 0.33, gy + b * 0.6); r.quadraticCurveTo(gx, gy + b * 0.67, gx + a * 0.33, gy + b * 0.6);
    x.lineCap = 'round'; for (const [e, k] of [[7, C.noir], [3.4, C.os]]) { x.strokeStyle = k; x.lineWidth = e; x.stroke(s); }
    x.setLineDash([7, 8]); for (const [e, k] of [[6, C.noir], [3, C.jaune]]) { x.strokeStyle = k; x.lineWidth = e; x.stroke(r); } x.globalAlpha = 1; x.setLineDash([]);
  }
  if (flash > 0) { x.globalAlpha = flash; x.fillStyle = '#fff3d6'; x.fill(cadre(x0 + 6, y0 + 6, x0 + c - 6, y0 + c - 6, 16, 83, t)); x.globalAlpha = 1; }
}
// Un bouton dessiné, jaune ou sombre, avec le mot de son choix.
export function bouton(x, l, h, t, { texte, sombre, appuye, grain = 23 }) {
  const d = appuye ? 7 : 0, g = graine(texte) % 97;
  bloc(x, 14, 11, l - 14, h - 11, t, grain + g, sombre
    ? { clair: C.encre, haut: '#33201c', grain: '#5a2a24', tranche: '#4d1d18', reflet: 'rgba(240,222,182,.36)', cerne: C.rouge, relief: 10, enfonce: d }
    : { clair: C.jaune, haut: '#f7c552', grain: '#c96512', tranche: '#9c3d0e', reflet: '#fff0cb', relief: 13, enfonce: d });
  const nom = sombre ? 'saisie' : 'bouton', o = { ecart: 0.11, angle: 0.05 }; let T = 46, m = mot(texte, nom, T, o); while (m.l > l - 60 && T > 14) { T -= 2; m = mot(texte, nom, T, o); }
  flotter(m.L, t, 1); for (const q of m.L) { q.x += l / 2 - m.l / 2; q.y += h / 2 - 5 + T * 0.33 + d; } for (const q of m.L) pose(x, q, 'plein');
}
// Ce qu'on écrit sur un joueur en 3D : son nom, les voix contre lui, son rôle une fois mort ou son vote.
export function pion(x, l, h, t, { nom, g, choisi, mort, marque, sous }) {
  const b = Math.max(16, Math.min(30, l * 0.23)), Y = l * 1.1, cx = l / 2; plaque(x, nom, cx, Y, b, l - 8, { fond: choisi ? C.jaune : mort ? '#9a8f84' : C.os, g, t });
  if (sous) plaque(x, sous, cx, Y - b * 0.98, b * 0.88, l - 6, { fond: sous[0] === '>' ? C.jaune : C.rouge, style: sous[0] === '>' ? 'bouton' : 'chute', g: g + 4, t });
  if (marque) plaque(x, String(marque), l * 0.8, l * 0.24, b * 1.25, l * 0.4, { fond: C.rouge, style: 'chute', g: g + 2, t });
}
// Où on en est et le nombre de réponses, en haut de l'écran.
export function etiquette(x, l, h, t, texte) {
  if (!texte) return; let T = 22, m; do m = mot(texte, 'chute', T, { ecart: 0.04, angle: 0.03 }); while (m.l > l - 8 && T-- > 12); x.save(); x.translate(l / 2, h / 2 + 7); enchainer(x, m.L.map((q) => ({ ...q, x: q.x - m.l / 2, k: 1 }))); x.restore();
}
// Un mot écrit droit, ramené à la largeur voulue. `cote` : 0 centré, 1 calé à gauche.
export function ecrire(x, texte, X, Y, T, lmax, style, cote = 0) { let m = mot(texte, style, T, { ecart: 0.06 }); while (m.l > lmax && T > 6) m = mot(texte, style, --T, { ecart: 0.06 }); enchainer(x, m.L.map((q) => ({ ...q, x: q.x + X - (cote ? 0 : m.l / 2), y: q.y + Y }))); return m.l; }
const blocs = new Map();
// Quelques lignes de texte centrées sur (X, Y), ou calées à gauche.
export function texte(x, s, X, Y, l, h, { style = 'texte', min = 7, lignes = 3, max = 20, cote = 0 } = {}) {
  const cle = `${s}|${Math.round(l)}|${Math.round(h)}|${style}|${cote}`; let b = blocs.get(cle); if (!b) { if (blocs.size > 90) blocs.clear(); blocs.set(cle, (b = composer(s, l, h, [style, style], min, lignes, max))); }
  enchainer(x, b.L.map((q) => ({ ...q, x: q.x + X + (cote ? b.l / 2 : 0), y: q.y + Y }))); return b;
}
// Sous l'image d'un rôle : son nom, en rouge la carte du vrai loup-garou, puis ce qu'il fait.
function legende(x, w, bas, e, r) { const H = e - bas; if (w < 125) { ecrire(x, r.nom, w / 2, bas + H * 0.52, Math.round(H * 0.46), w * 0.88, 'bouton'); ecrire(x, r.vrai, w / 2, bas + H * 0.82, Math.round(H * 0.28), w * 0.84, 'rouge'); return; } ecrire(x, r.nom, w / 2, bas + H * 0.3, Math.round(H * 0.3), w * 0.88, 'bouton'); ecrire(x, r.vrai, w / 2, bas + H * 0.49, Math.round(H * 0.16), w * 0.8, 'rouge'); texte(x, r.court, w / 2, bas + H * 0.74, w * 0.86, H * 0.4, { lignes: 3, max: Math.round(H * 0.19) }); }
// Le petit panneau écrit : fond plat, cerné d'encre.
export function plaque(x, s, cx, cy, H, lmax, { fond = C.os, style = 'bouton', g = 3, t = 0 } = {}) {
  let T = Math.round(H * 0.82), m = mot(s, style, T, { ecart: 0.07 }); while (m.l > lmax - 12 && T > 7) m = mot(s, style, --T, { ecart: 0.07 });
  const A = m.l / 2 + 7, e = cadre(cx - A, cy - H / 2, cx + A, cy + H / 2, 5, g, t, 1); x.strokeStyle = C.noir; x.lineWidth = 4.5; x.stroke(e); x.fillStyle = fond; x.fill(e); enchainer(x, m.L.map((q) => ({ ...q, x: q.x + cx - m.l / 2, y: q.y + cy + T * 0.35 }))); return A;
}
// Le gage : un panneau rouge avec un petit verre plein à gauche, centré sur (0, 0).
export function shot(x, s, H, lmax, t) {
  const v = H * 0.8; let T = Math.round(H * 0.72), m = mot(s, 'chute', T, { ecart: 0.07 }); while (m.l > lmax - v - 34 && T > 9) m = mot(s, 'chute', --T, { ecart: 0.07 });
  const A = (m.l + v + 30) / 2, e = cadre(-A, -H / 2, A, H / 2, 8, 17, t, 1), b = Math.sin(t * 5) * 2, g = new Path2D(), q = new Path2D(), X = -A + 10 + v / 2, w = v * 0.36; x.strokeStyle = C.noir; x.lineWidth = 6; x.lineJoin = 'round'; x.stroke(e); x.fillStyle = C.rouge; x.fill(e);
  g.moveTo(X - w, -v * 0.62); g.lineTo(X + w, -v * 0.62); g.lineTo(X + w * 0.72, v * 0.5); g.lineTo(X - w * 0.72, v * 0.5); g.closePath(); q.moveTo(X - w * 0.94, -v * 0.36 + b); q.lineTo(X + w * 0.94, -v * 0.36 - b); q.lineTo(X + w * 0.75, v * 0.34); q.lineTo(X - w * 0.75, v * 0.34); q.closePath();
  x.lineWidth = 5; x.stroke(g); x.fillStyle = C.os; x.fill(g); x.fillStyle = C.jaune; x.fill(q); x.lineWidth = 2.5; x.stroke(q); enchainer(x, m.L.map((c) => ({ ...c, x: c.x - A + v + 18, y: c.y + T * 0.35 })));
}
// Les yeux du joueur : ouverts, son vote compte ; fermés, il fait semblant.
export function yeux(x, cx, cy, k, ouvert, t = 0) {
  const cligne = ouvert && Math.floor(t * 6) % 22 === 0; for (const s of [-1, 1]) {
    x.save(); x.translate(cx + s * 10.5 * k, cy); x.scale(k, k); x.strokeStyle = C.noir; x.lineCap = 'round'; x.lineWidth = 2.6;
    if (ouvert && !cligne) { x.beginPath(); x.ellipse(0, 0, 8, 7.4, 0, 0, 7); x.fillStyle = '#fff8e6'; x.fill(); x.stroke(); x.fillStyle = C.noir; x.beginPath(); x.arc(Math.sin(t * 0.9) * 2.4, 0.6, 3.5, 0, 7); x.fill(); } else { x.beginPath(); x.moveTo(-7.5, -1); x.quadraticCurveTo(0, 6.5, 7.5, -1); x.moveTo(-5, 3); x.lineTo(-7, 6); x.moveTo(0, 4.5); x.lineTo(0, 8); x.moveTo(5, 3); x.lineTo(7, 6); x.stroke(); }
    x.restore();
  }
}
export function sens(x, l, h, t, vrai) {
  const s = vrai ? 'Pour de vrai' : 'Pour de faux', T = 17, m = mot(s, 'bouton', T, { ecart: 0.06 }), A = (m.l + 62) / 2, cx = l / 2, cy = h / 2, e = cadre(cx - A, cy - 13, cx + A, cy + 13, 8, 9, t, 1);
  x.strokeStyle = C.noir; x.lineWidth = 5; x.stroke(e); x.fillStyle = C.os; x.fill(e); yeux(x, cx - A + 25, cy, 0.95, vrai, t); enchainer(x, m.L.map((q) => ({ ...q, x: q.x + cx - A + 50, y: q.y + cy + 6 })));
}
// Une case du menu de choix : l'image à gauche, les trois textes à droite. Éteinte, la carte n'est pas dans la partie.
export function choix(x, l, h, t, { role, g, actif, nombre, appuye }) {
  const d = appuye ? 2 : 0, e = cadre(4, 4 + d, l - 4, h - 7 + d, 9, g, t, 1), c = Math.min(h - 22, l * 0.3), X = 10 + c + 7, L = l - X - 9, H = h - 11;
  x.lineJoin = 'round'; x.fillStyle = x.strokeStyle = C.noir; x.lineWidth = 4; x.save(); x.translate(0, 4 - d); x.stroke(e); x.fill(e); x.restore(); x.stroke(e); x.fillStyle = actif ? C.os : '#8f7d66'; x.fill(e);
  const y0 = (h - 3 - c) / 2 + d, z = cadre(10, y0, 10 + c, y0 + c, 7, g + 1, t, 0.8); x.save(); x.clip(z); x.fillStyle = role.fond[0]; x.fillRect(0, 0, l, h); x.translate(10 + c * 0.06, y0 + c * 0.06); x.scale(c * 0.0088, c * 0.0088);
  role.dessin((tr, k, ep = 4) => { const p = new Path2D(tr); if (k) { x.fillStyle = k; x.fill(p); } if (ep) { x.strokeStyle = C.noir; x.lineWidth = ep; x.stroke(p); } }, actif ? t : 0); x.restore(); x.lineWidth = 3; x.strokeStyle = C.noir; x.stroke(z);
  const n = Math.min(21, H * 0.27), v = Math.min(14, H * 0.19); ecrire(x, role.nom, X, 4 + d + n * 1.02, n, L - (nombre ? 26 : 0), 'bouton', 1); ecrire(x, role.vrai, X, 4 + d + n * 1.1 + v, v, L, 'rouge', 1);
  const y = 4 + n * 1.1 + v * 1.25, R = h - 10 - y; texte(x, role.court, X, y + R / 2 + d, L, R, { lignes: 3, min: 8, max: Math.min(15, R / 2), cote: 1 });
  if (!actif) { x.fillStyle = 'rgba(18,8,6,.52)'; x.fill(e); }
  if (nombre) plaque(x, 'x' + nombre, l - 19, 15 + d, 18, 40, { fond: C.jaune, g: g + 2, t });
}
// Le dos d'une carte : un damier rouge et les cornes du diable.
function dos(x, w, e, r, k, g, t) {
  const z = cadre(7 * k, 7 * k, w - 7 * k, e - 7 * k, r * 0.7, g + 1, t), c = w / 6; x.save(); x.clip(z); x.fillStyle = C.rougeO; x.fillRect(0, 0, w, e); x.fillStyle = C.rouge;
  for (let i = 0; i < 7; i++) for (let j = 0; j < e / c + 1; j++) if ((i + j) % 2) x.fillRect(i * c, j * c, c, c); x.restore(); x.strokeStyle = C.noir; x.lineWidth = 3; x.stroke(z); cornes(x, w / 2, e / 2 + 12 * k, w * 0.15, 10 * k, 34 * k);
}
// Bouche-trou. La phrase : une carte noire, ce qu'on y a écrit en jaune.
export function phrase(x, l, h, t, { texte: s, g, tour = 1, pied = 0 }) { // `pied` : la place gardée en bas pour une plaque
  const w = l - 18, e = h - 22, r = Math.min(20, h * 0.12); x.save(); x.translate(l / 2, h / 2 - 2); x.rotate(Math.sin(t * 1.4 + g) * 0.006 - 0.008); x.scale(Math.max(0.04, Math.abs(tour)), 1); x.translate(-w / 2, -e / 2); x.lineJoin = x.lineCap = 'round';
  const b = cadre(0, 0, w, e, r, g, t); x.fillStyle = x.strokeStyle = C.noir; x.lineWidth = 6; x.save(); x.translate(0, 6); x.fill(b); x.stroke(b); x.restore(); x.stroke(b); x.fillStyle = C.os; x.fill(b);
  if (tour < 0) { dos(x, w, e, r, Math.min(w, e) / 150, g, t); x.restore(); return; }
  x.fillStyle = C.encre; x.fill(cadre(5, 5, w - 5, e - 5, r * 0.8, g + 1, t, 1)); const c = bloquer(s, w - 34, e - pied - (e < 110 ? 16 : 30), ['chute', 'chuteFort'], 11, 7, 34, 1.12, 1.3); enchainer(x, c.L.map((q) => ({ ...q, x: q.x + w / 2, y: q.y + (e - pied) / 2 }))); x.restore();
}
// Une réponse dans le lot : une carte claire, jaune une fois choisie. La sienne est éteinte.
export function reponse(x, l, h, t, { texte: s, g, choisi, mienne, appuye }) {
  const d = appuye ? 4 : 0, b = cadre(6, 5 + d, l - 6, h - 11 + d, 11, g, t, 1.2), H = h - 16; x.lineJoin = 'round'; x.fillStyle = x.strokeStyle = C.noir; x.lineWidth = 5; x.save(); x.translate(0, 5 - d); x.stroke(b); x.fill(b); x.restore(); x.stroke(b);
  x.fillStyle = choisi ? C.jaune : mienne ? '#9a8f84' : C.os; x.fill(b); const haut = !mienne ? 0 : h > 70 ? 12 : 7, c = bloquer(s, l - 34, H - 10 - haut, ['bouton', 'bouton'], 7, h > 70 ? 4 : 3, 26, 1, 1.2); enchainer(x, c.L.map((q) => ({ ...q, x: q.x + l / 2, y: q.y + 5 + d + (H + haut) / 2 })));
  if (mienne) plaque(x, 'Ta carte', l / 2, h > 70 ? 15 : 9, h > 70 ? 19 : 14, 90, { fond: C.rouge, style: 'chute', g: g + 2, t });
}
// Bouche-trou, au début : la carte vierge qu'on remplit. En haut ce qu'on crée, dessous la carte, comme une vraie.
// Rend le rectangle de la carte, pour qu'elle puisse s'envoler vers le paquet.
export function vierge(x, l, h, t, { quoi, texte, invite, actif, guide, g }) {
  const serre = h < 230, Y = serre ? 34 : 70; if (!serre) plaque(x, 'Crée ta carte', l / 2, 16, 28, l - 40, { fond: C.rouge, style: 'chute', g, t }); // clavier ouvert : juste ce qu'on crée, la carte au plus grand
  const q = bloquer(serre ? 'Crée ta carte : ' + quoi.toLowerCase() : quoi, l - 40, 28, ['chute', 'chuteFort'], 12, 1, 26, 1.1, 1.1); enchainer(x, q.L.map((c) => ({ ...c, x: c.x + l / 2, y: c.y + Y - 20 })));
  const H = Math.max(50, h - Y - 18), W = Math.min(l - 30, Math.max(H * 0.8, 230)), X = (l - W) / 2, b = cadre(X, Y, X + W, Y + H, 14, g, t, 1.2); x.lineJoin = 'round';
  x.save(); x.translate(l / 2, Y + H / 2); x.rotate(-0.015); x.translate(-l / 2, -Y - H / 2);
  x.fillStyle = x.strokeStyle = C.noir; x.lineWidth = 6; x.save(); x.translate(0, 6); x.fill(b); x.stroke(b); x.restore(); x.stroke(b); x.fillStyle = C.os; x.fill(b);
  if (actif) { x.strokeStyle = C.jaune; x.lineWidth = 3; x.stroke(cadre(X + 7, Y + 7, X + W - 7, Y + H - 7, 10, g + 3, t, 1)); }
  const vide = !texte, s = (vide ? invite : texte) + (actif && t * 2 % 1 < 0.55 ? '|' : actif ? ' ' : ''), c = bloquer(s, W - 30, H - 60, vide ? ['invite', 'invite'] : ['bouton', 'bouton'], 10, 5, 30, 1, 1.15);
  enchainer(x, c.L.map((k) => ({ ...k, x: k.x + l / 2, y: k.y + Y + (H - 26) / 2 })));
  const e = mot('Bouche-trou', 'invite', 11, { ecart: 0.05 }); if (H > 110) enchainer(x, e.L.map((k) => ({ ...k, x: k.x + X + 14, y: k.y + Y + 18 }))); x.restore();
  if (guide) plaque(x, guide.texte, l / 2, Y + H - 2, 26, W + 20, { fond: guide.fond, style: guide.style, g: g + 5, t });
  return { x: X, y: Y, l: W, h: H };
}
// Le paquet sur la table : des cartes face cachée, un peu de travers. Celles qui arrivent glissent depuis le bord.
export function paquet(x, l, h, t, { n, arrivees = [], maintenant, titre }) {
  const ch = Math.max(40, Math.min(h - 40, 120)), cw = ch * 0.74, cx = l / 2, cy = (h - 26) / 2 + 2, r = 10;
  if (!n) { const z = cadre(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2, r, 9, t, 1); x.setLineDash([8, 7]); x.strokeStyle = C.osO; x.lineWidth = 3; x.stroke(z); x.setLineDash([]); }
  for (let i = 0; i < n; i++) {
    const a = arrivees.find((v) => v.i === i), p = a ? Math.min(1, (maintenant - a.t0) / 420) : 1, f = 1 - (1 - p) ** 3, q = hasard(i * 7 + 3);
    const dx = (q() - 0.5) * 16, dy = (q() - 0.5) * 8 - Math.min(i, 12) * 1.2, rot = (q() - 0.5) * 0.5, X = a ? cx + dx + (1 - f) * a.de * (l / 2 + cw) : cx + dx, Y = a ? cy + dy + (1 - f) * 30 : cy + dy;
    x.save(); x.translate(X, Y); x.rotate(rot + (a ? (1 - f) * a.de * 0.8 : 0)); x.translate(-cw / 2, -ch / 2); const b = cadre(0, 0, cw, ch, r, 40 + i, 0, 1); x.lineJoin = 'round';
    x.fillStyle = x.strokeStyle = C.noir; x.lineWidth = 4; x.save(); x.translate(0, 4); x.fill(b); x.stroke(b); x.restore(); x.stroke(b); x.fillStyle = C.os; x.fill(b); dos(x, cw, ch, r, ch / 150, 40 + i, 0); x.restore();
  }
  plaque(x, titre, l / 2, h - 13, 24, l - 20, { fond: n ? C.jaune : C.os, g: 12, t });
}
function bloquer(s, l, h, styles, min, lignes, max, gros, inter) { const cle = `${s}|${Math.round(l)}|${Math.round(h)}|${styles}`; let b = blocs.get(cle); if (!b) { if (blocs.size > 90) blocs.clear(); blocs.set(cle, (b = composer(s, l, h, styles, min, lignes, max, gros, inter))); } return b; }
// Une carte de mini-jeu. `tour` : 1 = face visible, -1 = dos ; entre les deux, elle pivote.
export function carte(x, l, h, t, { jeu, g, appuye, tour = 1, penche = 0 }) {
  const m = 10, w = l - m * 2, e = h - m * 2 - 5, r = Math.min(20, w * 0.1), k = w / 150, d = appuye ? 4 : 0;
  x.save(); x.translate(l / 2, h / 2 + d); x.rotate(penche + Math.sin(t * 1.4 + g) * 0.008); x.scale(Math.max(0.04, Math.abs(tour)), 1); x.translate(-w / 2, -e / 2 - 2); x.lineJoin = x.lineCap = 'round';
  const bord = cadre(0, 0, w, e, r, g, t); x.save(); x.translate(0, 6 - d); x.fillStyle = x.strokeStyle = C.noir; x.lineWidth = 5; x.fill(bord); x.stroke(bord); x.restore();
  x.strokeStyle = C.noir; x.lineWidth = 6; x.stroke(bord); x.fillStyle = C.os; x.fill(bord);
  if (tour < 0) { dos(x, w, e, r, k, g, t); x.restore(); return; }
  const bas = e * (jeu.vrai ? 0.6 : 1) - (jeu.vrai ? 0 : Math.max(34, e * 0.22)), z = cadre(8 * k, 8 * k, w - 8 * k, bas, r * 0.7, g + 1, t), A = Math.min(w - 26 * k, bas - 20 * k); x.save(); x.clip(z); x.fillStyle = jeu.fond[0]; x.fillRect(0, 0, w, e);
  x.fillStyle = jeu.fond[1]; x.beginPath(); for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.2; x.moveTo(w / 2, bas / 2); x.lineTo(w / 2 + Math.cos(a) * w * 1.4, bas / 2 + Math.sin(a) * w * 1.4); x.lineTo(w / 2 + Math.cos(a + 0.35) * w * 1.4, bas / 2 + Math.sin(a + 0.35) * w * 1.4); } x.fill();
  x.save(); x.translate(w / 2 - A / 2, (bas + 8 * k) / 2 - A / 2); x.scale(A / 100, A / 100);
  jeu.dessin((tr, c, ep = 4) => { const p = new Path2D(tr); if (c) { x.fillStyle = c; x.fill(p); } if (ep) { x.strokeStyle = C.noir; x.lineWidth = ep; x.stroke(p); } }, t); x.restore(); x.restore();
  x.strokeStyle = C.noir; x.lineWidth = 3.5; x.stroke(z);
  if (jeu.vrai) { legende(x, w, bas, e, jeu); x.restore(); return; }
  let T = Math.round((e - bas) * 0.72), n = mot(jeu.nom, 'bouton', T, { ecart: 0.08 }); while (n.l > w - 18 * k && T > 10) { T--; n = mot(jeu.nom, 'bouton', T, { ecart: 0.08 }); }
  for (const q of n.L) { q.x += w / 2 - n.l / 2; q.y += (bas + e) / 2 + T * 0.32; pose(x, q, 'plein'); }
  x.restore();
}
// Le code de la partie : une tuile par lettre. `curseur` : la case qui attend une lettre.
export function tuiles(x, l, h, t, { code, n, curseur = -1 }) {
  const c = Math.min(h - 16, (l - 24) / n - 6), p = c + 6, x0 = (l - p * n + 6) / 2, y0 = (h - c) / 2 - 3;
  for (let i = 0; i < n; i++) {
    const car = code[i], a = x0 + i * p, d = car ? Math.sin(t * 2 + i * 1.3) * 1.2 : 0;
    bloc(x, a, y0 + d, a + c, y0 + c + d, t, 51 + i * 7, car
      ? { clair: C.os, haut: '#f8ebcb', grain: '#b98f5e', tranche: '#8f6b45', reflet: 'rgba(0,0,0,0)', relief: 6 }
      : { clair: C.encre, haut: '#33201c', grain: '#5a2a24', tranche: '#4d1d18', reflet: 'rgba(240,222,182,.3)', cerne: i === curseur ? C.jaune : C.rouge, relief: 5 });
    if (car) { const T = c * 0.66, m = mot(car, 'bouton', T, { angle: 0.08, ecart: 0.06 }); for (const g of m.L) { g.x += a + c / 2 - m.l / 2; g.y += y0 + c / 2 + d + T * 0.34; pose(x, g, 'plein'); } }
    else if (i === curseur && Math.floor(t * 2) % 2 === 0) { x.fillStyle = C.jaune; x.beginPath(); x.roundRect(a + c / 2 - 2.5, y0 + c * 0.26, 5, c * 0.48, 2.5); x.fill(); }
  }
}
// Le bouton du QR code : ses trois gros carrés, et quelques cases.
export function qrBouton(x, l, h, t, { appuye }) {
  const d = appuye ? 3 : 0, e = cadre(5, 4 + d, l - 5, h - 8 + d, 8, 14, t, 1), c = (Math.min(l, h) - 26) / 7, X = (l - c * 7) / 2, Y = (h - 4 - c * 7) / 2 + d; x.lineJoin = 'round'; x.fillStyle = x.strokeStyle = C.noir; x.lineWidth = 5;
  x.save(); x.translate(0, 4 - d); x.stroke(e); x.fill(e); x.restore(); x.stroke(e); x.fillStyle = C.os; x.fill(e); x.fillStyle = C.noir;
  for (const [a, b] of [[0, 0], [4, 0], [0, 4]]) { x.fillRect(X + a * c, Y + b * c, c * 3, c * 3); x.fillStyle = C.os; x.fillRect(X + (a + 0.8) * c, Y + (b + 0.8) * c, c * 1.4, c * 1.4); x.fillStyle = C.noir; }
  x.fillStyle = C.rouge; for (const [a, b] of [[4, 4], [6, 4], [5, 5], [4, 6], [6, 6]]) x.fillRect(X + a * c, Y + b * c, c, c);
}
export function panneau(x, x0, y0, x1, y1, t) { const e = cadre(x0, y0, x1, y1, 12, 33, t, 1.2); x.lineJoin = 'round'; x.strokeStyle = C.noir; x.lineWidth = 16; x.stroke(e); x.strokeStyle = C.rouge; x.lineWidth = 8; x.stroke(e); x.fillStyle = C.os; x.fill(e); }
export function retour(x, l, h, t, { appuye }) {
  const cx = l / 2 + (appuye ? -2 : 0), cy = h / 2, w = Math.sin(t * 2) * 0.6; x.lineCap = x.lineJoin = 'round';
  for (const [e, k] of [[13, C.noir], [6, C.os]]) { x.strokeStyle = k; x.lineWidth = e; x.beginPath(); x.moveTo(cx + 12, cy + w); x.lineTo(cx - 11, cy); x.moveTo(cx - 3, cy - 9); x.lineTo(cx - 12, cy + w); x.lineTo(cx - 3, cy + 9); x.stroke(); }
}
export function croix(x, l, h, t, { appuye }) {
  const cx = l / 2, cy = h / 2 + (appuye ? 2 : 0), r = 8.5, w = Math.sin(t * 2) * 0.5; x.lineCap = 'round';
  for (const [e, k] of [[13, C.noir], [6, C.os]]) { x.strokeStyle = k; x.lineWidth = e; x.beginPath(); x.moveTo(cx - r, cy - r + w); x.lineTo(cx + r, cy + r); x.moveTo(cx + r - w, cy - r); x.lineTo(cx - r, cy + r + w); x.stroke(); }
}

/* ---------- Éclats derrière le diable quand il change de pose ---------- */
export function eclats(x, l, h, cx, cy, etape, g) {
  if (etape > 2) return; const r = hasard(g), n = 14, u = h * 0.01;
  for (const passe of [0, 1]) { const q = hasard(g);
    for (let i = 0; i < n; i++) {
      const a = ((i + q() * 0.6) / n) * 6.283, r0 = u * (27 + [0, 8, 17][etape] + q() * 6), r1 = r0 + u * (13 + q() * 16) * [1, 0.8, 0.35][etape], e = u * [2.1, 1.5, 0.8][etape];
      const c = Math.cos(a), s = Math.sin(a), p = new Path2D(); p.moveTo(cx + c * r0, cy + s * r0); p.lineTo(cx + c * r1 - s * e, cy + s * r1 + c * e); p.quadraticCurveTo(cx + c * (r1 + e), cy + s * (r1 + e), cx + c * r1 + s * e, cy + s * r1 - c * e); p.closePath();
      if (!passe) { x.strokeStyle = C.noir; x.lineWidth = 7; x.lineJoin = 'round'; x.stroke(p); } else { x.fillStyle = i % 3 ? C.os : C.jaune; x.fill(p); }
    } }
}
