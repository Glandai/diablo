// Le loup-garou du diable. Ce module tourne sur le téléphone de l'hôte : lui seul connaît tous les rôles.
// Chaque téléphone reçoit sa propre vue (`vue(id)`) et renvoie des coups (`coup(id, c)`). Aucun affichage ici.
import { ROLES, SPECIAUX, le } from './roles.js';
import * as X from './textes.js';

export const MIN = 5;
// secondes. `tour` : un rôle joue pendant que les autres font un faux vote.
const TEMPS = { roles: 90, secret: 40, tour: 45, election: 60, vote: 60, videur: 40, heritier: 30 };
const ABSENCE = 45000; // au-delà, celui qui a quitté la partie est éliminé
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
    Object.assign(this, { alea, horloge, surChange }); this.k = 0; this.tour = 0; this.vip = null; this.sado = null; this.fin = null; this.potions = { sauver: true, tuer: true }; this.garde = null; this.sondes = [];
    this.J = joueurs.map(({ id, nom }) => ({ id, nom, role: 'fetard', mort: false, lie: null, notes: [], parti: 0 }));
    this.choix = ajuster(compo, joueurs.length); this.distribuer(); this.raconter([...X.INTRO.map((f) => this.page(f())), this.page(['pointe', X.YEUX], { acte: 'yeux' })], () => this.cartes());
  }
  /* ---------- Outils ---------- */
  un(L) { return L[Math.floor(this.alea() * L.length)]; }
  melanger(L) { const M = [...L]; for (let i = M.length - 1; i > 0; i--) { const j = Math.floor(this.alea() * (i + 1)); [M[i], M[j]] = [M[j], M[i]]; } return M; }
  j(id) { return this.J.find((j) => j.id === id); }
  get vivants() { return this.J.filter((j) => !j.mort); }
  de(role) { return this.vivants.filter((j) => j.role === role); }
  page([pose, texte], plus = {}) { return { pose, texte, ...plus }; }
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
  // Une suite de pages lues par tout le monde ; l'hôte tourne la page.
  raconter(pages, apres) { if (!pages.length) return apres(); this.k++; this.phase = 'recit'; this.Q = null; this.butoir = 0; this.pages = pages; this.apres = apres; this.surChange(); }
  // Une question par joueur ; on continue quand tous les vivants présents ont répondu, ou au bout du temps.
  demander(phase, Q, apres) { this.k++; this.phase = phase; this.Q = Q; this.pages = null; this.apres = apres; this.debut = this.horloge(); this.butoir = this.debut + TEMPS[phase] * 1000; this.surChange(); }
  suite() {
    if (this.phase === 'recit') { this.pages.shift(); if (this.pages.length) { this.k++; this.surChange(); } else this.apres(); } else if (this.phase === 'debat') this.voter();
  }
  attendus() { return this.Q ? [...this.Q].filter(([id, q]) => !q.fait && !q.libre && !this.j(id).parti) : []; }
  clore() { const f = this.apres; this.apres = null; f(); }
  tic() {
    const t = this.horloge(); if (this.fin) return;
    if (this.butoir && t > this.butoir) { if (this.phase === 'debat') return this.voter(); return this.clore(); }
    // personne ne se trahit en répondant trop vite : un tour dure au moins six secondes
    if (this.Q && !this.attendus().length && (t - this.debut > 6000 || this.phase !== 'tour')) this.clore();
  }
  // Qui est connecté en ce moment
  presents(ids) { let c = false; for (const j of this.J) { const la = ids.includes(j.id); if (la && j.parti) { j.parti = 0; c = true; } else if (!la && !j.parti) { j.parti = this.horloge(); c = true; } } if (c) this.surChange(); }
  // ceux qui ne reviennent pas sont éliminés entre deux étapes
  fuyards() { return this.vivants.filter((j) => j.parti && this.horloge() - j.parti > ABSENCE); }

  coup(id, c) {
    const q = this.Q?.get(id); if (!q || q.fait || c?.k !== this.k || !Array.isArray(c.sel)) return;
    const permis = q.type === 'option' ? q.options.filter((o) => !o.inactif).map((o) => o.id) : q.type === 'pion' ? q.cibles : [], sel = [...new Set(c.sel)].filter((s) => permis.includes(s)).slice(0, q.nb ?? 1);
    q.sel = sel; if (c.ok && (q.type === 'ok' || sel.length === (q.nb ?? 1))) { const autre = q.valider?.(sel); if (autre) { this.Q.set(id, { sel: [], ...autre, libre: q.libre }); } else q.fait = true; }
    this.surChange(); this.tic();
  }
  pion(texte, cibles, plus = {}) { return { type: 'pion', texte, cibles: cibles.map((j) => j.id), sel: [], nb: 1, ...plus }; }
  // Le faux vote : le même écran que le vrai, mais il ne compte pas. Les morts peuvent y répondre, sans qu'on les attende.
  sonder(Q, genre) {
    const autres = this.J.filter((j) => !Q.has(j.id)), poser = (f) => { for (const j of autres) Q.set(j.id, { ...f(j), libre: j.mort }); };
    if (genre === 'deux' || genre === 'trois') {
      const [texte, ...o] = this.phrase(genre === 'deux' ? 'DEUX' : 'TROIS'); return poser(() => ({ type: 'option', texte, sel: [], options: o.map((s, i) => ({ id: String(i), texte: s, sombre: i === o.length - 1 })), valider: ([i]) => (genre === 'trois' && i === '1' ? this.pion(X.PAYER, this.vivants) : null) }));
    }
    if (genre === 'couple') { const texte = this.phrase('COUPLES'); return poser(() => this.pion(texte, this.vivants, { nb: 2 })); }
    const [texte, dit] = this.phrase('SONDAGES'), voix = new Map(); poser(() => this.pion(texte, this.vivants, { valider: ([c]) => { voix.set(c, (voix.get(c) ?? 0) + 1); } })); this.sondes.push({ voix, dit });
  }
  // Le tour d'un rôle : `vrais(joueur)` donne sa question à chacun de ceux qui l'ont.
  tourDe(role, genre, vrais, apres) {
    if (!this.appele(role)) return apres(); const Q = new Map(); for (const j of this.de(role)) Q.set(j.id, { ...vrais(j), vrai: true });
    this.sonder(Q, genre); this.role = role; this.demander('tour', Q, () => { this.role = null; apres(Q); });
  }

  cartes() { this.demander('roles', new Map(this.J.map((j) => [j.id, { type: 'ok', fiche: true, texte: X.CARTE, sel: [], bouton: "J'AI VU" }])), () => this.soir()); }
  /* ---------- Le soir : chaque rôle joue son tour ---------- */
  soir() {
    const F = this.fuyards(); if (F.length) return this.regler(F.map((j) => [j.id, 'fuite']), () => this.soir());
    this.tour++; this.n = { proie: null, garde: null, grille: null }; this.sondes = []; const texte = this.tour === 1 ? X.SOIR[0] : X.SOIR[1 + ((this.tour - 2) % (X.SOIR.length - 1))];
    const L = [...(this.tour === 1 ? ['larpeur', 'organisateur'] : []), 'dj', 'secu', 'agresseur', 'sam', 'barman'], suivant = () => { const r = L.shift(); if (r) this[r](suivant); else this.matin(); };
    this.raconter([this.page(['accueil', texte], { acte: 'arrivee' })], suivant);
  }
  larpeur(apres) {
    let vole = null; this.tourDe('larpeur', 'deux', (j) => ({ type: 'option', texte: 'Deux cartes traînent au *vestiaire*. Voles-en une.', sel: [], options: this.milieu.map((r, i) => ({ id: String(i), texte: ROLES[r].nom })), valider: ([i]) => { vole = this.milieu[i]; this.Q.get(j.id).retour = `T'es plus Larpeur. Maintenant t'es ${X.crie(ROLES[vole].nom)}.`; } }), () => {
      for (const j of this.de('larpeur')) { vole ??= this.un(this.milieu); j.role = vole; j.notes.push('Ancien Larpeur. Carte volée.'); this.tas.splice(this.tas.indexOf('larpeur'), 1); } apres();
    });
  }
  organisateur(apres) {
    this.tourDe('organisateur', 'couple', () => this.pion("Quels *deux* tu rends amoureux ? L'un crève, l'autre aussi.", this.J, { nb: 2, valider: ([a, b]) => { this.lies = [this.j(a), this.j(b)]; } }), () => {
      if (this.lies) { const [a, b] = this.lies; a.lie = b.id; b.lie = a.id; a.notes.push(`En couple avec ${b.nom}.`); b.notes.push(`En couple avec ${a.nom}.`); }
      this.demander('secret', new Map(this.J.map((j) => [j.id, { type: 'ok', sel: [], bouton: 'COMPRIS', texte: j.lie ? `T'es en *couple* avec ${X.crie(this.j(j.lie).nom)}. Si ça crève, tu crèves.` : this.phrase('RIEN') }])), apres);
    });
  }
  dj(apres) {
    this.tourDe('dj', 'tete', (d) => this.pion('Tu regardes la *carte* de qui ?', this.vivants.filter((j) => j !== d), { valider: ([c]) => { const x = this.j(c); d.notes.push(`${x.nom} : ${ROLES[x.role].nom}.`); this.Q.get(d.id).retour = `${X.crie(x.nom)}, c'est ${le(x.role).replace(/(\S+)$/, '*$1*')}.`; } }), () => apres());
  }
  secu(apres) { this.tourDe('secu', 'tete', () => this.pion('Tu *protèges* qui cette nuit ?', this.vivants.filter((j) => j.id !== this.garde), { valider: ([c]) => { this.n.garde = c; } }), () => { this.garde = this.n.garde; apres(); }); }
  agresseur(apres) {
    const meute = this.de('agresseur'); this.tourDe('agresseur', 'tete', () => this.pion(meute.length > 1 ? "Qui on *défonce* ? Mettez-vous d'accord." : 'Qui tu *défonces* cette nuit ?', this.vivants.filter((j) => j.role !== 'agresseur'), { meute: true }), (Q) => {
      const voix = new Map(); for (const a of meute) for (const s of Q.get(a.id).sel) voix.set(s, (voix.get(s) ?? 0) + 1);
      const max = Math.max(0, ...voix.values()); this.n.proie = max ? this.un([...voix].filter(([, v]) => v === max).map(([i]) => i)) : null; apres();
    });
  }
  sam(apres) {
    this.tourDe('sam', 'deux', (s) => ({ type: 'option', texte: 'Tu *espionnes* les Agresseurs ? Une chance sur quatre de te faire choper.', sel: [], options: [{ id: 'mater', texte: 'ESPIONNER' }, { id: 'dormir', texte: 'NE RIEN VOIR', sombre: true }], valider: ([o]) => {
      const V = this.vivants, a = this.un(this.de('agresseur')); if (o !== 'mater' || !a) return; const faux = this.melanger(V.filter((j) => j.role !== 'agresseur' && j !== s)).slice(0, V.length >= 8 ? 2 : 1), L = this.melanger([a, ...faux]).map((j) => j.nom);
      if (this.alea() < 0.25) this.n.grille = s.id; s.notes.push(`Soir ${this.tour} : ${L.slice(0, -1).join(', ')} ou ${L.at(-1)}.`); this.Q.get(s.id).retour = `Y en a un qui *cogne*. C'est ${L.slice(0, -1).map(X.crie).join(', ')} ou ${X.crie(L.at(-1))}.`;
    } }), () => { if (this.n.grille) this.n.proie = this.n.grille; apres(); });
  }
  barman(apres) {
    const n = this.n, P = this.potions; n.acte = null; this.tourDe('barman', 'trois', (b) => ({ type: 'option', sel: [], texte: n.proie ? (n.proie === b.id ? "C'est *toi* qu'ils défoncent. Tu fais quoi ?" : `Ils défoncent ${X.crie(this.j(n.proie).nom)}. Tu fais *quoi* ?`) : 'Personne se fait défoncer. Tu fais *quoi* ?',
      options: [{ id: 'sauver', texte: P.sauver ? 'SAUVER' : 'DÉJÀ SERVI', inactif: !P.sauver || !n.proie }, { id: 'tuer', texte: P.tuer ? 'EMPOISONNER' : 'DÉJÀ SERVI', inactif: !P.tuer }, { id: 'rien', texte: 'RIEN FAIRE', sombre: true }],
      valider: ([a]) => { if (a === 'sauver') n.acte = { sauve: true }; if (a === 'tuer') return this.pion("Qui tu *empoisonnes* ?", this.vivants.filter((j) => j !== b), { vrai: true, valider: ([c]) => { n.acte = { tue: c }; } }); } }), () => apres());
  }
  /* ---------- Le matin : on compte les dents ---------- */
  matin() {
    const n = this.n, acte = n.acte, morts = []; if (acte?.sauve) this.potions.sauver = false; if (acte?.tue) this.potions.tuer = false;
    if (n.proie && !acte?.sauve && n.garde !== n.proie) morts.push([n.proie, 'tabassage']); if (acte?.tue) morts.push([acte.tue, 'poison']);
    const P = morts.length ? [] : [this.page(['hanches', this.phrase('CALME')], { acte: 'calme' })];
    // un seul résultat de sondage par matin, le plus net
    const S = this.sondes.map((s) => [Math.max(0, ...s.voix.values()), s]).sort((a, b) => b[0] - a[0])[0]; if (S?.[0] > 1) { const g = this.j(this.un([...S[1].voix].filter(([, v]) => v === S[0]).map(([i]) => i))); P.push(this.page(['pointe', S[1].dit(X.crie(g.nom))], { acte: 'doigts', qui: g.id })); }
    this.regler(morts, () => this.jour(), P);
  }

  /* ---------- Les morts ---------- */
  // `morts` : [[id, cause, par]]. Enchaîne les accros, le Videur et l'héritage du VIP.
  histoire(nom) { const R = (this.reste ??= {}); if (!R[nom]?.length) R[nom] = this.melanger(X[nom]); return R[nom].pop(); }
  regler(morts, apres, epilogue = []) {
    const pages = [], file = [...morts], videurs = [], premier = this.tour === 1;
    while (file.length) {
      const [id, cause, par] = file.shift(), j = this.j(id); if (!j || j.mort) continue; j.mort = true;
      const [acte, f] = this.histoire({ tabassage: 'TABASSAGE', poison: 'POISON', lien: 'CHAGRIN', videur: 'VIDEUR', vote: 'VIREE', fuite: 'FUITE' }[cause]);
      pages.push(this.page(['triomphe', f(X.crie(j.nom), X.crie(this.j(par)?.nom ?? '?'))], { acte, qui: id, par, revele: j.role, cache: id }));
      if (j.role === 'sado' && premier && !this.sado && cause !== 'fuite') { this.sado = id; pages.push(this.page(['triomphe', X.SADO(j.nom)], { acte: 'fete', qui: id })); }
      if (j.lie && !this.j(j.lie).mort) file.push([j.lie, 'lien']); if (j.role === 'videur' && cause !== 'fuite') videurs.push(j);
    }
    this.raconter([...pages, ...epilogue], () => this.videurs(videurs, () => this.heritage(() => { if (!this.gagne()) apres(); })));
  }
  videurs(L, apres) {
    const v = L.shift(); if (!v) return apres(); const C = this.vivants; if (!C.length || v.parti) return this.videurs(L, apres); let c = null;
    const Q = new Map(this.J.map((j) => [j.id, { type: 'attente', libre: true, texte: `${X.crie(v.nom)} était *Videur*. Et il lui reste un coup à mettre.`.replace('il lui reste', 'ça garde'), sel: [] }])); Q.set(v.id, this.pion("T'es *mort*. Mais t'emportes qui ?", C, { valider: ([i]) => { c = i; } }));
    this.demander('videur', Q, () => (c ? this.regler([[c, 'videur', v.id]], () => this.videurs(L, apres)) : this.videurs(L, apres)));
  }
  heritage(apres) {
    const v = this.j(this.vip); if (!v?.mort || this.bilan() || !this.vivants.length) return apres(); let c = null; const donner = () => { this.vip = c ?? this.un(this.vivants).id; this.raconter([this.page(['accueil', X.HERITIER(this.j(this.vip).nom)], { acte: 'vip', qui: this.vip })], apres); };
    if (v.parti) return donner(); const Q = new Map(this.J.map((j) => [j.id, { type: 'attente', libre: true, texte: `Le *VIP* est mort. ${X.crie(v.nom)} choisit à qui filer son bracelet.`, sel: [] }])); Q.set(v.id, this.pion('À qui tu files ton *bracelet* VIP ?', this.vivants, { valider: ([i]) => { c = i; } })); this.demander('heritier', Q, donner);
  }
  bilan() {
    const V = this.vivants, l = V.filter((j) => j.role === 'agresseur').length; if (!V.length) return 'personne';
    if (V.length === 2 && V[0].lie === V[1].id && (V[0].role === 'agresseur') !== (V[1].role === 'agresseur')) return 'couple'; if (!l) return 'fetards'; return l >= V.length - l ? 'agresseurs' : null;
  }
  gagne() { const g = this.bilan(); if (!g) return false; this.k++; this.phase = 'fin'; this.fin = g; this.Q = this.pages = null; this.butoir = 0; this.surChange(); return true; }

  /* ---------- Le jour ---------- */
  jour() {
    if (this.vip || !this.choix.vip) return this.debattre(); const voix = new Map();
    this.demander('election', this.urne(X.ELECTION, voix), () => { const c = this.depouiller(voix)[0]; this.vip = (c.length ? this.un(c) : this.un(this.vivants).id); this.raconter([this.page(['accueil', X.VIP(this.j(this.vip).nom)], { acte: 'vip', qui: this.vip })], () => this.debattre()); });
  }
  urne(texte, voix) { return new Map(this.J.map((j) => [j.id, j.mort ? { type: 'attente', libre: true, sel: [], texte: "T'es *mort*. Les morts votent pas. Les morts ferment leur gueule." } : this.pion(texte, this.vivants.filter((k) => k !== j || voix.soi), { vrai: true, valider: ([c]) => { voix.set(j.id, c); } })])); }
  depouiller(voix) { const T = new Map(); for (const [v, c] of voix) T.set(c, (T.get(c) ?? 0) + (v === this.vip ? 2 : 1)); const max = Math.max(0, ...T.values()); return [max ? [...T].filter(([, n]) => n === max).map(([i]) => i) : [], T]; }
  debattre() {
    const F = this.fuyards(); if (F.length) return this.regler(F.map((j) => [j.id, 'fuite']), () => this.debattre());
    this.k++; this.phase = 'debat'; this.Q = this.pages = null; this.texteDebat = this.phrase('DEBAT'); this.butoir = this.horloge() + Math.min(300, 60 + this.vivants.length * 20) * 1000; this.surChange();
  }
  voter() {
    const voix = new Map(); this.demander('vote', this.urne(X.VOTE, voix), () => {
      const [tete, T] = this.depouiller(voix), votes = { compte: Object.fromEntries(T), vers: Object.fromEntries([...voix].map(([v, c]) => [v, this.j(c).nom])) };
      const dit = !tete.length ? X.MUETS : tete.length > 1 ? this.phrase('PERSONNE') : `${X.crie(this.j(tete[0]).nom)} prend ${T.get(tete[0])} voix. *Dehors*, sale merde.`;
      this.raconter([this.page(['pointe', dit], { votes })], () => (tete.length === 1 ? this.regler([[tete[0], 'vote']], () => this.soir()) : this.soir()));
    });
  }

  /* ---------- Ce que voit un téléphone ---------- */
  vue(id) {
    const moi = this.j(id), t = this.horloge(), q = this.Q?.get(id), p = this.phase === 'recit' ? this.pages[0] : null, mort = !!moi?.mort && !this.aVenir(id), tout = !!this.fin || mort;
    const v = { k: this.k, phase: this.phase, tour: this.tour, hote: id === 'hote', reste: this.butoir ? Math.max(0, this.butoir - t) : null, vip: this.vip, role: this.role ?? null, decor: this.phase === 'tour' ? DECORS[this.role] ?? 'club' : /^(election|debat|vote|heritier|videur)$/.test(this.phase) || p?.votes ? 'rue' : 'club',
      gens: this.J.map((j) => ({ id: j.id, nom: j.nom, mort: j.mort && !this.aVenir(j.id), parti: !!j.parti, role: this.fin || (j.mort && !this.aVenir(j.id)) || (tout && moi !== j) ? j.role : null, gagne: this.fin ? this.vainqueur(j) : false })),
      moi: moi && { id, role: moi.role, mort, notes: moi.notes, complices: moi.role === 'agresseur' ? this.J.filter((j) => j.role === 'agresseur' && j !== moi).map((j) => j.nom) : [] } };
    if (p) Object.assign(v, { texte: p.texte, pose: p.pose, acte: p.acte ? { nom: p.acte, qui: p.qui ?? null, par: p.par ?? null, role: p.revele ?? null } : null, votes: p.votes ?? null });
    else if (this.fin) Object.assign(v, { texte: X.FINS[this.fin] });
    else if (this.phase === 'debat') Object.assign(v, { texte: moi && !moi.mort ? this.texteDebat : "T'es *mort*. Tu sais tout, et tu fermes ta gueule." });
    else if (q) {
      const total = [...this.Q.values()].filter((o) => !o.libre); v.q = { type: q.type, texte: q.fait ? q.retour ?? X.ATTEND[this.k % X.ATTEND.length] : q.texte, cibles: q.cibles, options: q.options, vrai: q.vrai, nb: q.nb, sel: q.sel, fait: !!q.fait, fiche: !!q.fiche, bouton: q.bouton, prets: total.filter((o) => o.fait).length, total: total.length };
      if (q.meute) { v.q.marques = {}; for (const [i, o] of this.Q) if (o.meute && i !== id) for (const s of o.sel) v.q.marques[s] = (v.q.marques[s] ?? 0) + 1; }
      // les autres voient aussi bouger des votes, ceux de leurs voisins : les deux écrans se ressemblent
      else if (this.role === 'agresseur' && q.type === 'pion' && !q.vrai) { const F = [...this.Q].filter(([, o]) => !o.vrai), i = F.findIndex(([k]) => k === id); v.q.marques = {}; for (let d = 1; d < Math.min(F.length, this.de('agresseur').length); d++) for (const s of F[(i + d) % F.length][1].sel) v.q.marques[s] = (v.q.marques[s] ?? 0) + 1; }
    }
    return v;
  }
  // le rôle d'un mort ne s'affiche qu'une fois que le diable l'a dit
  aVenir(id) { return this.phase === 'recit' && this.pages.some((p) => p.cache === id); }
  vainqueur(j) { if (j.id === this.sado) return true; if (this.fin === 'couple') return !j.mort; if (this.fin === 'personne') return false; return (j.role === 'agresseur') === (this.fin === 'agresseurs'); }
}
