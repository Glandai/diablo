// Le loup-garou du diable. Ce module tourne sur le téléphone de l'hôte : lui seul connaît tous les rôles.
// Chaque téléphone reçoit sa propre vue (`vue(id)`) et renvoie des coups (`coup(id, c)`). Aucun affichage ici.
import { ROLES, SPECIAUX, le } from './roles.js';
import * as X from './textes.js';

export const MIN = 5;
const ABSENCE = 45000; // ms : au-delà, celui qui a quitté la partie est éliminé
const DECORS = { barman: 'bar', agresseur: 'chiottes', secu: 'cameras', sam: 'rue', larpeur: 'bar' };

/* ---------- Le choix des cartes ---------- */
// { agresseurs, cartes: [rôles], vip } ; les places restantes sont des Fêtards.
export const plafond = (n) => Math.max(1, Math.ceil(n / 2) - 1);
export function proposer(n) { const a = n < 7 ? 1 : n < 12 ? 2 : 3; return { agresseurs: a, cartes: SPECIAUX.slice(0, Math.max(1, Math.min(n - a - 1, 7))), vip: true }; }
// Remet un choix (venu du réseau, ou fait pour un autre nombre de joueurs) dans les clous.
export function ajuster(c, joueurs) {
  const n = Math.max(MIN, joueurs); if (!c) return proposer(n); const a = Math.max(1, Math.min(plafond(n), Math.floor(+c.agresseurs) || 1));
  return { agresseurs: a, cartes: SPECIAUX.filter((r) => Array.isArray(c.cartes) && c.cartes.includes(r)).slice(0, n - a), vip: c.vip !== false };
}

export class Soiree {
  constructor(joueurs, { compo = null, alea = Math.random, horloge = Date.now, surChange = () => {} } = {}) {
    Object.assign(this, { alea, horloge, surChange }); this.k = 0; this.tour = 0; this.vip = null; this.sado = null; this.fin = null; this.potions = { sauver: true, tuer: true }; this.garde = null;
    this.J = joueurs.map(({ id, nom }) => ({ id, nom, role: 'fetard', mort: false, lie: null, notes: [], parti: 0 }));
    this.choix = ajuster(compo, joueurs.length); this.distribuer(); this.cartes();
  }
  /* ---------- Outils ---------- */
  un(L) { return L[Math.floor(this.alea() * L.length)]; }
  melanger(L) { const M = [...L]; for (let i = M.length - 1; i > 0; i--) { const j = Math.floor(this.alea() * (i + 1)); [M[i], M[j]] = [M[j], M[i]]; } return M; }
  j(id) { return this.J.find((j) => j.id === id); }
  get vivants() { return this.J.filter((j) => !j.mort); }
  de(role) { return this.vivants.filter((j) => j.role === role); }
  // une phrase au hasard, sans répéter tant qu'il en reste
  phrase(nom, ...a) { const R = (this.reste ??= {}), T = X[nom]; if (!R[nom]?.length) R[nom] = this.melanger(T); const f = R[nom].pop(); return typeof f === 'function' ? f(...a) : f; }

  distribuer() {
    const n = this.J.length, { agresseurs, cartes } = this.choix, roles = [...Array(agresseurs).fill('agresseur'), ...cartes]; while (roles.length < n) roles.push('fetard');
    // le Larpeur choisit entre deux cartes restées au milieu
    this.milieu = cartes.includes('larpeur') ? this.melanger([...SPECIAUX.filter((r) => !cartes.includes(r)), 'fetard', 'agresseur']).slice(0, 2) : [];
    this.melanger(roles).forEach((r, i) => { this.J[i].role = r; }); this.compo = roles; this.tas = [...roles, ...this.milieu];
  }
  // Un rôle est appelé tant qu'on ne l'a pas vu mourir, même si sa carte est restée au milieu : personne n'en déduit rien.
  appele(r) { return this.tas.filter((x) => x === r).length > this.J.filter((j) => j.mort && j.role === r).length; }
  /* ---------- Étapes ---------- */
  // Une annonce lue par tout le monde ; l'hôte passe à la suite. Une page : { texte, toi, pour, montre, votes, cache }.
  raconter(pages, apres) { if (!pages.length) return apres(); this.k++; this.phase = 'recit'; this.Q = null; this.pages = pages; this.apres = apres; this.surChange(); }
  // Une question par joueur ; on continue dès que tous les vivants présents ont répondu. Il n'y a pas de chrono.
  demander(phase, Q, apres) { this.k++; this.phase = phase; this.Q = Q; this.pages = null; this.apres = apres; this.surChange(); }
  suite() {
    if (this.phase === 'recit') { this.pages.shift(); if (this.pages.length) { this.k++; this.surChange(); } else this.apres(); } else if (this.phase === 'debat') this.voter();
  }
  attendus() { return this.Q ? [...this.Q].filter(([id, q]) => !q.fait && !q.libre && !this.j(id).parti).map(([id]) => id) : []; }
  tic() { if (!this.fin && this.Q && !this.attendus().length) { const f = this.apres; this.apres = null; f(); } }
  // Qui est connecté en ce moment
  presents(ids) { let c = false; for (const j of this.J) { const la = ids.includes(j.id); if (la && j.parti) { j.parti = 0; c = true; } else if (!la && !j.parti) { j.parti = this.horloge(); c = true; } } if (c) this.surChange(); }
  // ceux qui ne reviennent pas sont éliminés entre deux étapes
  fuyards() { return this.vivants.filter((j) => j.parti && this.horloge() - j.parti > ABSENCE); }

  coup(id, c) {
    const q = this.Q?.get(id); if (!q || q.fait || c?.k !== this.k || !Array.isArray(c.sel)) return;
    const permis = q.type === 'option' ? q.options.filter((o) => !o.inactif).map((o) => o.id) : q.type === 'pion' ? q.cibles : [], sel = [...new Set(c.sel)].filter((s) => permis.includes(s)).slice(0, q.nb ?? 1);
    q.sel = sel; if (c.ok && (q.type === 'ok' || sel.length === (q.nb ?? 1) || (q.blanc && !sel.length))) { const autre = q.valider?.(sel); if (autre) { this.Q.set(id, { sel: [], ...autre, libre: q.libre }); } else q.fait = true; }
    this.surChange(); this.tic();
  }
  pion(texte, cibles, plus = {}) { return { type: 'pion', texte, cibles: cibles.map((j) => j.id), sel: [], nb: 1, ...plus }; }
  // Le tour d'un rôle. Tout le monde a la même question sous les yeux ; seule compte la réponse de ceux qui ont le rôle.
  // `commune(joueur)` : la question ; `vraie(joueur)` : ce qui change pour ceux qui jouent pour de vrai.
  tourDe(role, commune, vraie, apres) {
    if (!this.appele(role)) return apres(); this.role = role;
    const Q = new Map(this.J.map((j) => [j.id, j.mort ? { type: 'attente', libre: true, sel: [], texte: X.MORT } : { ...commune(j), ...(j.role === role ? { ...vraie(j), vrai: true } : {}) }]));
    this.demander('tour', Q, () => { this.role = null; apres(Q); });
  }
  // Ce qu'il faut retenir, avec la tête de ceux dont on parle (null : un inconnu) et, s'il y en a une, la carte.
  montrer(texte, ids, plus = {}) { return { type: 'ok', sel: [], bouton: 'COMPRIS', texte, montre: { ids, ...plus }, vrai: true }; }
  sauf(j) { return this.vivants.filter((k) => k !== j); }

  cartes() { this.demander('roles', new Map(this.J.map((j) => [j.id, { type: 'ok', fiche: true, texte: X.CARTE, sel: [], bouton: "J'AI VU" }])), () => this.soir()); }
  /* ---------- Le soir : chaque rôle joue son tour ---------- */
  soir() {
    const F = this.fuyards(); if (F.length) return this.regler(F.map((j) => [j.id, 'fuite']), () => this.soir());
    this.tour++; this.n = { proie: null, garde: null, grille: null };
    const L = [...(this.tour === 1 ? ['larpeur', 'organisateur'] : []), 'dj', 'secu', 'agresseur', 'sam', 'barman'], suivant = () => { const r = L.shift(); if (r) this[r](suivant); else this.matin(); }; suivant();
  }
  larpeur(apres) {
    let vole = null; const O = (noms) => noms.map((texte, i) => ({ id: String(i), texte })); this.tourDe('larpeur', () => ({ type: 'option', texte: X.QUESTION.larpeur, sel: [], options: O(['CELLE DE GAUCHE', 'CELLE DE DROITE']) }), (j) => ({ options: O(this.milieu.map((r) => ROLES[r].nom)), valider: ([i]) => { vole = this.milieu[i]; return this.montrer(`T'es plus Larpeur. Maintenant t'es ${X.crie(ROLES[vole].nom)}.`, [j.id], { role: vole }); } }), () => {
      for (const j of this.de('larpeur')) { vole ??= this.un(this.milieu); j.role = vole; j.notes.push('Ancien Larpeur. Carte volée.'); this.tas.splice(this.tas.indexOf('larpeur'), 1); } apres();
    });
  }
  organisateur(apres) {
    if (!this.appele('organisateur')) return apres(); const q = () => this.pion(X.QUESTION.organisateur, this.J, { nb: 2 }); this.tourDe('organisateur', q, () => ({ valider: ([a, b]) => { this.lies = [this.j(a), this.j(b)]; } }), () => {
      if (this.lies) { const [a, b] = this.lies; a.lie = b.id; b.lie = a.id; a.notes.push(`En couple avec ${b.nom}.`); b.notes.push(`En couple avec ${a.nom}.`); }
      this.demander('secret', new Map(this.J.map((j) => [j.id, j.lie ? this.montrer(`T'es en *couple* avec ${X.crie(this.j(j.lie).nom)}. Si l'un crève, l'autre aussi.`, [j.lie]) : this.montrer(this.phrase('SEUL'), [null])])), apres);
    });
  }
  dj(apres) {
    this.tourDe('dj', (j) => this.pion(X.QUESTION.dj, this.sauf(j)), (d) => ({ valider: ([c]) => { const x = this.j(c); d.notes.push(`${x.nom} : ${ROLES[x.role].nom}.`); return this.montrer(`${X.crie(x.nom)}, c'est ${le(x.role).replace(/(\S+)$/, '*$1*')}.`, [c], { role: x.role }); } }), () => apres());
  }
  secu(apres) { this.tourDe('secu', () => this.pion(X.QUESTION.secu, this.vivants), () => ({ cibles: this.vivants.filter((j) => j.id !== this.garde).map((j) => j.id), valider: ([c]) => { this.n.garde = c; } }), () => { this.garde = this.n.garde; apres(); }); }
  agresseur(apres) {
    const meute = this.de('agresseur'); this.tourDe('agresseur', (j) => this.pion(X.QUESTION.agresseur, this.sauf(j)), () => ({ cibles: this.vivants.filter((j) => j.role !== 'agresseur').map((j) => j.id), meute: true }), (Q) => {
      const voix = new Map(); for (const a of meute) for (const s of Q.get(a.id).sel) voix.set(s, (voix.get(s) ?? 0) + 1);
      const max = Math.max(0, ...voix.values()); this.n.proie = max ? this.un([...voix].filter(([, v]) => v === max).map(([i]) => i)) : null; apres();
    });
  }
  sam(apres) {
    this.tourDe('sam', () => ({ type: 'option', texte: X.QUESTION.sam, sel: [], options: [{ id: 'mater', texte: 'ESPIONNER' }, { id: 'dormir', texte: 'NE RIEN VOIR', sombre: true }] }), (s) => ({ valider: ([o]) => {
      const V = this.vivants, a = this.un(this.de('agresseur')); if (o !== 'mater' || !a) return; const faux = this.melanger(V.filter((j) => j.role !== 'agresseur' && j !== s)).slice(0, V.length >= 8 ? 2 : 1), M = this.melanger([a, ...faux]), L = M.map((j) => j.nom);
      if (this.alea() < 0.25) this.n.grille = s.id; s.notes.push(`Soir ${this.tour} : ${L.slice(0, -1).join(', ')} ou ${L.at(-1)}.`); return this.montrer(`L'un d'eux est un *Agresseur* : ${L.slice(0, -1).map(X.crie).join(', ')} ou ${X.crie(L.at(-1))}.`, M.map((j) => j.id));
    } }), () => { if (this.n.grille) this.n.proie = this.n.grille; apres(); });
  }
  // Le Barman voit la vraie victime ; les autres ont la même question devant un inconnu.
  barman(apres) {
    const n = this.n, P = this.potions, O = (s, t) => [{ id: 'sauver', texte: s ? 'SAUVER' : 'DÉJÀ SERVI', inactif: !s || !n.proie }, { id: 'tuer', texte: t ? 'EMPOISONNER' : 'DÉJÀ SERVI', inactif: !t }, { id: 'rien', texte: 'NE RIEN FAIRE', sombre: true }], viser = (j, plus) => this.pion(X.QUESTION.poison, this.sauf(j), plus); n.acte = null;
    this.tourDe('barman', (j) => ({ type: 'option', sel: [], texte: n.proie ? X.QUESTION.barman : X.QUESTION.calme, montre: n.proie ? { ids: [null], attaque: true } : null, options: O(true, true), valider: ([a]) => (a === 'tuer' ? viser(j) : null) }), (b) => ({
      texte: !n.proie ? X.QUESTION.calme : n.proie === b.id ? X.QUESTION.toi : `${X.crie(this.j(n.proie).nom)} s'est fait *attaquer*. Tu fais quoi ?`, montre: n.proie ? { ids: [n.proie], attaque: true } : null, options: O(P.sauver, P.tuer),
      valider: ([a]) => { if (a === 'sauver') n.acte = { sauve: true }; if (a === 'tuer') return viser(b, { vrai: true, valider: ([c]) => { n.acte = { tue: c }; } }); } }), () => apres());
  }
  /* ---------- Le matin : on compte les morts ---------- */
  matin() {
    const n = this.n, acte = n.acte, morts = []; if (acte?.sauve) this.potions.sauver = false; if (acte?.tue) this.potions.tuer = false;
    if (n.proie && !acte?.sauve && n.garde !== n.proie) morts.push([n.proie, 'nuit']); if (acte?.tue) morts.push([acte.tue, 'poison']);
    if (morts.length) this.regler(morts, () => this.jour()); else this.raconter([{ texte: this.phrase('CALME') }], () => this.jour());
  }
  // `morts` : [[id, cause, par]]. Un mort, une page : sa tête, sa carte, son shot. Enchaîne le couple, le Videur et le bracelet du VIP.
  regler(morts, apres) {
    const pages = [], file = [...morts], videurs = [], premier = this.tour === 1;
    while (file.length) {
      const [id, cause, par] = file.shift(), j = this.j(id); if (!j || j.mort) continue; j.mort = true; const sado = j.role === 'sado' && premier && !this.sado && cause !== 'fuite'; if (sado) this.sado = id;
      const n = X.crie(j.nom); pages.push({ texte: sado ? X.SADO(n) : this.phrase('MORTS_' + cause, n, X.crie(this.j(par)?.nom ?? '?')), toi: sado ? X.SADO_TOI : X.TOI, pour: id, montre: { ids: [id], role: j.role, mort: true, shot: true }, cache: id });
      if (j.lie && !this.j(j.lie).mort) file.push([j.lie, 'lien', id]); if (j.role === 'videur' && cause !== 'fuite') videurs.push(j);
    }
    this.raconter(pages, () => this.videurs(videurs, () => this.heritage(() => { if (!this.gagne()) apres(); })));
  }
  // Un seul joueur répond, les autres voient qui on attend.
  seul(phase, j, question, texte, apres) { const Q = new Map(this.J.map((k) => [k.id, { type: 'attente', libre: true, sel: [], texte, montre: { ids: [j.id], mort: true } }])); Q.set(j.id, question); this.demander(phase, Q, apres); }
  videurs(L, apres) {
    const v = L.shift(), C = this.vivants; if (!v) return apres(); if (!C.length || v.parti) return this.videurs(L, apres); let c = null;
    this.seul('videur', v, this.pion(X.QUESTION.videur, C, { vrai: true, valider: ([i]) => { c = i; } }), X.ATTEND_VIDEUR(X.crie(v.nom)), () => (c ? this.regler([[c, 'videur', v.id]], () => this.videurs(L, apres)) : this.videurs(L, apres)));
  }
  heritage(apres) {
    const v = this.j(this.vip); if (!v?.mort || this.bilan() || !this.vivants.length) return apres(); let c = null; const donner = () => { this.vip = c ?? this.un(this.vivants).id; this.raconter([{ texte: X.HERITIER(X.crie(this.j(this.vip).nom)), montre: { ids: [this.vip], vip: true } }], apres); };
    if (v.parti) return donner(); this.seul('heritier', v, this.pion(X.QUESTION.heritier, this.vivants, { vrai: true, valider: ([i]) => { c = i; } }), X.ATTEND_HERITIER(X.crie(v.nom)), donner);
  }
  bilan() {
    const V = this.vivants, l = V.filter((j) => j.role === 'agresseur').length; if (!V.length) return 'personne';
    if (V.length === 2 && V[0].lie === V[1].id && (V[0].role === 'agresseur') !== (V[1].role === 'agresseur')) return 'couple'; if (!l) return 'fetards'; return l >= V.length - l ? 'agresseurs' : null;
  }
  gagne() { const g = this.bilan(); if (!g) return false; this.k++; this.phase = 'fin'; this.fin = g; this.Q = this.pages = null; this.surChange(); return true; }

  /* ---------- Le jour ---------- */
  jour() {
    if (this.vip || !this.choix.vip) return this.debattre();
    this.scrutin('election', X.ELECTION, null, (id) => { this.vip = id; this.debattre(X.VIP(X.crie(this.j(id).nom))); }, () => this.debattre());
  }
  // Un vote de tous les vivants. Le vote blanc est permis et reste secret : on n'annonce que les voix reçues.
  // À égalité, ils choisissent : on revote entre les premiers, ou on passe.
  scrutin(phase, texte, entre, elu, personne) {
    const voix = new Map(), C = entre ? entre.map((i) => this.j(i)).filter((j) => !j.mort) : this.vivants;
    this.demander(phase, new Map(this.J.map((j) => [j.id, j.mort ? { type: 'attente', libre: true, sel: [], texte: X.MORT } : this.pion(texte, C.filter((k) => k !== j), { vrai: true, blanc: true, seuls: entre ?? undefined, valider: ([c]) => { if (c) voix.set(j.id, c); } })])), () => {
      const [tete, compte] = this.depouiller(voix); if (tete.length === 1) return elu(tete[0], compte); if (!tete.length) return this.raconter([{ texte: X.AUCUNE[phase] }], personne);
      const noms = tete.map((i) => X.crie(this.j(i).nom)), liste = noms.length > 3 ? `*${noms.length}* personnes` : noms.slice(0, -1).join(', ') + ' et ' + noms.at(-1), choix = new Map(), montre = tete.length < 5 ? { ids: tete, voix: compte } : null;
      this.demander('egalite', new Map(this.J.map((j) => [j.id, j.mort ? { type: 'attente', libre: true, sel: [], texte: X.EGALITE(liste), montre } : { type: 'option', vrai: true, sel: [], texte: X.EGALITE(liste), montre, options: [{ id: 'revoter', texte: 'REVOTER' }, { id: 'passer', texte: 'PASSER LE TOUR', sombre: true }], valider: ([c]) => { choix.set(j.id, c); } }])), () => {
        const [t] = this.depouiller(choix); if (t.length === 1 && t[0] === 'revoter') return this.scrutin(phase, X.SECOND(liste), tete, elu, personne); this.raconter([{ texte: X.PASSE[phase] }], personne);
      });
    });
  }
  // [les premiers, { qui: voix }] ; celle du VIP compte double
  depouiller(voix) { const T = {}; for (const [v, c] of voix) T[c] = (T[c] ?? 0) + (v === this.vip ? 2 : 1); const max = Math.max(0, ...Object.values(T)); return [Object.keys(T).filter((i) => T[i] === max), T]; }
  debattre(texte = null) {
    const F = this.fuyards(); if (F.length) return this.regler(F.map((j) => [j.id, 'fuite']), () => this.debattre(texte));
    this.k++; this.phase = 'debat'; this.Q = this.pages = null; this.texteDebat = texte ?? this.phrase('DEBAT'); this.surChange();
  }
  voter() {
    this.scrutin('vote', X.VOTE, null, (id, compte) => this.raconter([{ texte: X.VERDICT(X.crie(this.j(id).nom), compte[id]), votes: compte }], () => this.regler([[id, 'vote']], () => this.soir())), () => this.soir());
  }

  /* ---------- Ce que voit un téléphone ---------- */
  vue(id) {
    const moi = this.j(id), q = this.Q?.get(id), p = this.phase === 'recit' ? this.pages[0] : null, mort = !!moi?.mort && !this.aVenir(id), tout = !!this.fin || mort, jour = /^(election|debat|vote|egalite|heritier|videur)$/.test(this.phase);
    const v = { k: this.k, phase: this.phase, tour: this.tour, hote: id === 'hote', vip: this.vip, role: this.role ?? null, decor: this.phase === 'tour' ? DECORS[this.role] ?? 'club' : jour || p?.votes ? 'rue' : 'club',
      gens: this.J.map((j) => ({ id: j.id, nom: j.nom, mort: j.mort && !this.aVenir(j.id), parti: !!j.parti, role: this.fin || (j.mort && !this.aVenir(j.id)) || (tout && moi !== j) ? j.role : null, gagne: this.fin ? this.vainqueur(j) : false })),
      moi: moi && { id, role: moi.role, mort, notes: moi.notes, complices: moi.role === 'agresseur' ? this.J.filter((j) => j.role === 'agresseur' && j !== moi).map((j) => j.nom) : [] } };
    if (p) Object.assign(v, { texte: p.pour === id && p.toi ? p.toi : p.texte, montre: p.montre ?? null, votes: p.votes ?? null });
    else if (this.fin) v.texte = X.FINS[this.fin];
    else if (this.phase === 'debat') v.texte = moi && !moi.mort ? this.texteDebat : X.MORT;
    else if (q) {
      const total = [...this.Q.values()].filter((o) => !o.libre), L = this.attendus(), fait = !!q.fait;
      // sans chrono, on dit qui traîne ; jamais pendant le tour d'un rôle, ça le trahirait
      const traine = fait && this.phase !== 'tour' && L.length && L.length < 3 ? X.TRAINE(L.map((i) => X.crie(this.j(i).nom)).join(' et ')) : X.ATTEND;
      v.montre = fait ? null : q.montre ?? null; v.q = { type: q.type, texte: fait ? traine : q.texte, cibles: q.cibles, options: q.options, vrai: q.vrai, blanc: q.blanc, seuls: q.seuls, nb: q.nb, sel: q.sel, fait, fiche: !!q.fiche, bouton: q.bouton, prets: total.filter((o) => o.fait).length, total: total.length };
      if (q.meute) { v.q.marques = {}; for (const [i, o] of this.Q) if (o.meute && i !== id) for (const s of o.sel) v.q.marques[s] = (v.q.marques[s] ?? 0) + 1; }
    }
    return v;
  }
  // le rôle d'un mort ne s'affiche qu'une fois que le diable l'a dit
  aVenir(id) { return this.phase === 'recit' && this.pages.some((p) => p.cache === id); }
  vainqueur(j) { if (j.id === this.sado) return true; if (this.fin === 'couple') return !j.mort; if (this.fin === 'personne') return false; return (j.role === 'agresseur') === (this.fin === 'agresseurs'); }
}
