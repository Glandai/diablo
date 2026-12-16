// Le loup-garou du diable. Ce module tourne sur le téléphone de l'hôte : lui seul connaît tous les rôles.
// Chaque téléphone reçoit sa propre vue (`vue(id)`) et renvoie des coups (`coup(id, c)`). Aucun affichage ici.
import { ROLES, le } from './roles.js';
import * as X from './textes.js';

export const MIN = 5;
const SPECIAUX = ['barman', 'videur', 'secu', 'sam', 'organisateur', 'sado', 'larpeur'];
const TEMPS = { roles: 90, debut: 60, secret: 40, nuit: 75, bar: 45, election: 60, vote: 60, videur: 40, heritier: 30 }; // secondes
const ABSENCE = 45000; // au-delà, celui qui a quitté la partie est éliminé

export class Soiree {
  constructor(joueurs, { alea = Math.random, horloge = Date.now, surChange = () => {} } = {}) {
    Object.assign(this, { alea, horloge, surChange }); this.k = 0; this.tour = 0; this.vip = null; this.sado = null; this.fin = null; this.potions = { sauver: true, tuer: true }; this.garde = null; this.sondes = [];
    this.J = joueurs.map(({ id, nom }) => ({ id, nom, role: 'fetard', mort: false, lie: null, notes: [], parti: 0 }));
    this.distribuer(); this.raconter(X.INTRO.map((f) => ({ ...this.page(f(this.J.length)) })), () => this.cartes());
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
    const n = this.J.length, loups = n < 7 ? 1 : n < 11 ? 2 : 3, libres = n - loups - 1;
    // toujours un DJ, et au moins un simple Fêtard
    const sp = this.melanger(SPECIAUX.filter((r) => n >= 6 || r !== 'organisateur')), pris = sp.splice(0, Math.max(0, Math.min(libres - 1, 6)));
    const roles = [...Array(loups).fill('agresseur'), 'dj', ...pris]; while (roles.length < n) roles.push('fetard');
    // le Larpeur choisit entre deux cartes restées au milieu
    if (pris.includes('larpeur')) this.milieu = this.melanger([sp[0] ?? 'fetard', this.alea() < 0.35 ? 'agresseur' : sp[1] ?? 'fetard']);
    this.melanger(roles).forEach((r, i) => { this.J[i].role = r; }); this.compo = roles;
  }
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
    // personne n'a le temps de se trahir en répondant trop vite : une étape de nuit dure au moins quatre secondes
    if (this.Q && !this.attendus().length && (t - this.debut > 4000 || !/^(nuit|bar|debut)$/.test(this.phase))) this.clore();
  }
  // Qui est connecté en ce moment
  presents(ids) { let c = false; for (const j of this.J) { const la = ids.includes(j.id); if (la && j.parti) { j.parti = 0; c = true; } else if (!la && !j.parti) { j.parti = this.horloge(); c = true; } } if (c) this.surChange(); }
  // ceux qui ne reviennent pas sont éliminés entre deux étapes
  fuyards() { return this.vivants.filter((j) => j.parti && this.horloge() - j.parti > ABSENCE); }

  coup(id, c) {
    const q = this.Q?.get(id); if (!q || q.fait || c?.k !== this.k || !Array.isArray(c.sel)) return;
    const permis = q.type === 'option' ? q.options.map((o) => o.id) : q.type === 'pion' ? q.cibles : [], sel = [...new Set(c.sel)].filter((s) => permis.includes(s)).slice(0, q.nb ?? 1);
    q.sel = sel; if (c.ok && (q.type === 'ok' || sel.length === (q.nb ?? 1))) { const autre = q.valider?.(sel); if (autre) { this.Q.set(id, { sel: [], ...autre }); } else q.fait = true; }
    this.surChange(); this.tic();
  }
  pion(texte, cibles, plus = {}) { return { type: 'pion', texte, cibles: cibles.map((j) => j.id), sel: [], nb: 1, ...plus }; }
  // Le sondage occupe tous ceux qui n'ont rien à faire ; les morts peuvent y répondre, sans qu'on les attende.
  sonder(Q) {
    if (!this.sacSondes?.length) this.sacSondes = this.melanger(X.SONDAGES); const s = this.sacSondes.pop(), voix = new Map();
    for (const j of this.J) if (!Q.has(j.id)) Q.set(j.id, this.pion(s[0], this.J.filter((k) => k !== j), { libre: j.mort, valider: ([c]) => { voix.set(c, (voix.get(c) ?? 0) + 1); } }));
    this.sondes.push({ voix, dit: s[1] }); return Q;
  }

  cartes() { this.demander('roles', new Map(this.J.map((j) => [j.id, { type: 'ok', fiche: true, texte: X.CARTE, sel: [], bouton: "J'AI VU" }])), () => this.avant()); }
  avant() {
    const [la] = this.de('larpeur'), [org] = this.de('organisateur'); if (!la && !org) return this.tomber(() => this.nuit()); const Q = new Map(); let vole = null, lies = null;
    if (la) Q.set(la.id, { type: 'option', texte: 'Deux rôles traînent au *vestiaire*. Vole-en un, mytho.', options: this.milieu.map((r, i) => ({ id: String(i), texte: ROLES[r].nom })), sel: [], valider: ([i]) => { vole = this.milieu[i]; } });
    if (org) Q.set(org.id, this.pion('Rends *deux* personnes accros. Si l\'une crève, l\'autre suit.', this.J, { nb: 2, valider: (s) => { lies = s; } }));
    this.tomber(() => this.demander('debut', this.sonder(Q), () => {
      if (la) { la.role = vole ?? this.un(this.milieu); la.notes.push(`Tu étais Larpeur. T'as volé ${le(la.role)}.`); this.vole = la.role; }
      if (lies) { const [a, b] = lies.map((i) => this.j(i)); a.lie = b.id; b.lie = a.id; a.notes.push(`Accro à ${b.nom}.`); b.notes.push(`Accro à ${a.nom}.`); }
      this.secret(la);
    }));
  }
  secret(la) {
    this.demander('secret', new Map(this.J.map((j) => {
      const T = []; if (j === la) T.push(`T'es plus Larpeur. T'es *${ROLES[j.role].nom}*, maintenant.`); if (j.lie) T.push(`T'es *accro* à ${X.crie(this.j(j.lie).nom)}. Si ça crève, tu crèves.`);
      return [j.id, { type: 'ok', texte: T.join(' ') || this.phrase('RIEN'), sel: [], bouton: 'COMPRIS' }];
    })), () => this.nuit());
  }
  tomber(apres) { this.raconter([this.page(['reflechit', this.phrase('NUIT')])], apres); this.tombe = true; }

  /* ---------- La nuit ---------- */
  nuit() {
    const F = this.fuyards(); if (F.length) return this.regler(F.map((j) => [j.id, 'fuite']), () => this.nuit());
    if (!this.tombe) return this.tomber(() => this.nuit()); this.tombe = false; this.tour++;
    const V = this.vivants, Q = new Map(), meute = this.de('agresseur'), n = { proie: null, garde: null, grille: null }; this.n = n;
    for (const a of meute) Q.set(a.id, this.pion(meute.length > 1 ? 'Qui on *défonce* ? Mettez-vous d\'accord, bande de tarés.' : 'Qui tu *défonces* cette nuit ?', V.filter((j) => j.role !== 'agresseur'), { meute: true }));
    for (const d of this.de('dj')) Q.set(d.id, this.pion('Tu vois tout depuis ta *cabine*. Tu mates qui ?', V.filter((j) => j !== d), { valider: ([c]) => { const x = this.j(c), s = `${x.nom} : ${ROLES[x.role].nom}.`; d.notes.push(s); Q.get(d.id).retour = `${X.crie(x.nom)}, c'est ${le(x.role).replace(/(\S+)$/, '*$1*')}. Garde ça pour toi. Ou pas.`; } }));
    for (const s of this.de('secu')) Q.set(s.id, this.pion('Sur quelle gueule tu braques tes *caméras* ?', V.filter((j) => j.id !== this.garde), { valider: ([c]) => { n.garde = c; } }));
    for (const s of this.de('sam')) Q.set(s.id, { type: 'option', texte: "T'es *sobre*. Tu mates, ou tu fermes les yeux ?", sel: [], options: [{ id: 'mater', texte: 'MATER' }, { id: 'dormir', texte: 'YEUX FERMÉS', sombre: true }], valider: ([o]) => {
      if (o !== 'mater') return; const a = this.un(meute); if (!a) return; const faux = this.melanger(V.filter((j) => j.role !== 'agresseur' && j !== s)).slice(0, V.length >= 8 ? 2 : 1), L = this.melanger([a, ...faux]).map((j) => j.nom);
      if (this.alea() < 0.25) n.grille = s.id; const t = L.slice(0, -1).join(', ') + ' ou ' + L.at(-1); s.notes.push(`Nuit ${this.tour} : ${t}.`); Q.get(s.id).retour = `Y en a un qui *cogne*. C'est ${L.slice(0, -1).map(X.crie).join(', ')} ou ${X.crie(L.at(-1))}.`;
    } });
    this.demander('nuit', this.sonder(Q), () => {
      const voix = new Map(); for (const a of meute) for (const s of Q.get(a.id).sel) voix.set(s, (voix.get(s) ?? 0) + 1);
      const max = Math.max(0, ...voix.values()); n.proie = n.grille ?? (max ? this.un([...voix].filter(([, v]) => v === max).map(([i]) => i)) : null); this.garde = n.garde; this.bar();
    });
  }
  bar() {
    // l'étape a toujours lieu si un Barman était dans la boîte, même mort ou à sec : sinon tout le monde saurait
    if (!this.compo.includes('barman') && this.vole !== 'barman') return this.matin(null); const Q = new Map(), n = this.n, [b] = this.de('barman'), P = this.potions; let acte = null;
    if (b && (P.sauver || P.tuer)) {
      const o = []; if (P.sauver && n.proie) o.push({ id: 'sauver', texte: 'SAUVER' }); if (P.tuer) o.push({ id: 'tuer', texte: 'EMPOISONNER' }); o.push({ id: 'rien', texte: 'RIEN FAIRE', sombre: true });
      Q.set(b.id, { type: 'option', sel: [], options: o, texte: n.proie ? (n.proie === b.id ? "C'est *toi* qu'ils défoncent. Tu fais quoi ?" : `Ils sont en train de défoncer ${X.crie(this.j(n.proie).nom)}. Tu fais *quoi* ?`) : 'Personne se fait défoncer. Tu fais *quoi* ?',
        valider: ([a]) => { if (a === 'sauver') acte = { sauve: true }; if (a === 'tuer') return this.pion('À qui tu sers ton verre de *merde* ?', this.vivants.filter((j) => j !== b), { valider: ([c]) => { acte = { tue: c }; } }); } });
    }
    this.demander('bar', this.sonder(Q), () => this.matin(acte));
  }
  matin(acte) {
    const n = this.n, morts = []; if (acte?.sauve) this.potions.sauver = false; if (acte?.tue) this.potions.tuer = false;
    if (n.proie && !acte?.sauve && n.garde !== n.proie) morts.push([n.proie, 'tabassage']); if (acte?.tue) morts.push([acte.tue, 'poison']);
    const P = []; if (!morts.length) P.push(this.page(['hanches', this.phrase('CALME')]));
    for (const s of this.sondes) { const max = Math.max(0, ...s.voix.values()); if (max < 2) continue; const g = this.j(this.un([...s.voix].filter(([, v]) => v === max).map(([i]) => i))); P.push(this.page(['pointe', s.dit(X.crie(g.nom))], { pion: g.id })); } this.sondes = [];
    this.regler(morts, () => this.jour(), P);
  }

  /* ---------- Les morts ---------- */
  // `morts` : [[id, cause, par]]. Enchaîne les accros, le Videur et l'héritage du VIP.
  regler(morts, apres, epilogue = [], vire = false) {
    const pages = [], file = [...morts], videurs = [], premier = this.tour === 1;
    while (file.length) {
      const [id, cause, par] = file.shift(), j = this.j(id); if (!j || j.mort) continue; j.mort = true; const N = X.crie(j.nom), R = le(j.role);
      const recit = { tabassage: () => this.phrase('TABASSAGE', N), poison: () => this.phrase('POISON', N), lien: () => this.phrase('CHAGRIN', N), videur: () => this.phrase('VIDEUR', N, X.crie(this.j(par)?.nom ?? '?')), vote: () => this.phrase('VIREE', N), fuite: () => this.phrase('FUITE', N) }[cause]();
      pages.push(this.page([cause === 'vote' ? 'pointe' : 'triomphe', recit], { pion: id, cache: id }));
      if (j.role === 'sado' && premier && !this.sado && cause !== 'fuite') { this.sado = id; pages.push(this.page(['triomphe', X.SADO(j.nom)], { pion: id })); }
      else { const s = this.phrase(j.role === 'agresseur' ? 'JUSTE' : 'RATE').replace('*LE_ROLE*', R.split(' ').map((m) => `*${m}*`).join(' ')); pages.push(this.page([j.role === 'agresseur' ? 'hanches' : 'reflechit', s[0] === '*' ? s[0] + s[1].toUpperCase() + s.slice(2) : s], { pion: id })); }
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
    const v = this.j(this.vip); if (!v?.mort || this.bilan() || !this.vivants.length) return apres(); let c = null; const donner = () => { this.vip = c ?? this.un(this.vivants).id; this.raconter([this.page(['accueil', X.HERITIER(this.j(this.vip).nom)], { pion: this.vip })], apres); };
    if (v.parti) return donner(); const Q = new Map(this.J.map((j) => [j.id, { type: 'attente', libre: true, texte: `Le *VIP* est mort. ${X.crie(v.nom)} choisit à qui filer son bracelet.`, sel: [] }])); Q.set(v.id, this.pion('À qui tu files ton *bracelet* VIP ?', this.vivants, { valider: ([i]) => { c = i; } })); this.demander('heritier', Q, donner);
  }
  bilan() {
    const V = this.vivants, l = V.filter((j) => j.role === 'agresseur').length; if (!V.length) return 'personne';
    if (V.length === 2 && V[0].lie === V[1].id && (V[0].role === 'agresseur') !== (V[1].role === 'agresseur')) return 'couple'; if (!l) return 'fetards'; return l >= V.length - l ? 'agresseurs' : null;
  }
  gagne() { const g = this.bilan(); if (!g) return false; this.k++; this.phase = 'fin'; this.fin = g; this.Q = this.pages = null; this.butoir = 0; this.surChange(); return true; }

  /* ---------- Le jour ---------- */
  jour() {
    if (this.vip) return this.debattre(); const voix = new Map();
    this.demander('election', this.urne(X.ELECTION, voix), () => { const c = this.depouiller(voix)[0]; this.vip = (c.length ? this.un(c) : this.un(this.vivants).id); this.raconter([this.page(['accueil', X.VIP(this.j(this.vip).nom)], { pion: this.vip })], () => this.debattre()); });
  }
  urne(texte, voix) { return new Map(this.J.map((j) => [j.id, j.mort ? { type: 'attente', libre: true, sel: [], texte: "T'es *mort*. Les morts votent pas. Les morts ferment leur gueule." } : this.pion(texte, this.vivants.filter((k) => k !== j || voix.soi), { valider: ([c]) => { voix.set(j.id, c); } })])); }
  depouiller(voix) { const T = new Map(); for (const [v, c] of voix) T.set(c, (T.get(c) ?? 0) + (v === this.vip ? 2 : 1)); const max = Math.max(0, ...T.values()); return [max ? [...T].filter(([, n]) => n === max).map(([i]) => i) : [], T]; }
  debattre() {
    const F = this.fuyards(); if (F.length) return this.regler(F.map((j) => [j.id, 'fuite']), () => this.debattre());
    this.k++; this.phase = 'debat'; this.Q = this.pages = null; this.texteDebat = this.phrase('DEBAT'); this.butoir = this.horloge() + Math.min(300, 60 + this.vivants.length * 20) * 1000; this.surChange();
  }
  voter() {
    const voix = new Map(); this.demander('vote', this.urne(X.VOTE, voix), () => {
      const [tete, T] = this.depouiller(voix), votes = { compte: Object.fromEntries(T), vers: Object.fromEntries([...voix].map(([v, c]) => [v, this.j(c).nom])) };
      const dit = !tete.length ? X.MUETS : tete.length > 1 ? this.phrase('PERSONNE') : `${X.crie(this.j(tete[0]).nom)} prend ${T.get(tete[0])} voix. *Dehors*, sale merde.`;
      this.raconter([this.page(['pointe', dit], { votes })], () => (tete.length === 1 ? this.regler([[tete[0], 'vote']], () => this.nuit()) : this.nuit()));
    });
  }

  /* ---------- Ce que voit un téléphone ---------- */
  vue(id) {
    const moi = this.j(id), t = this.horloge(), q = this.Q?.get(id), p = this.phase === 'recit' ? this.pages[0] : null, mort = !!moi?.mort && !this.aVenir(id), tout = !!this.fin || mort;
    const v = { k: this.k, phase: this.phase, tour: this.tour, hote: id === 'hote', reste: this.butoir ? Math.max(0, this.butoir - t) : null, vip: this.vip, compo: this.compo,
      gens: this.J.map((j) => ({ id: j.id, nom: j.nom, mort: j.mort && !this.aVenir(j.id), parti: !!j.parti, role: this.fin || (j.mort && !this.aVenir(j.id)) || (tout && moi !== j) ? j.role : null, gagne: this.fin ? this.vainqueur(j) : false })),
      moi: moi && { id, role: moi.role, mort, notes: moi.notes, complices: moi.role === 'agresseur' ? this.J.filter((j) => j.role === 'agresseur' && j !== moi).map((j) => j.nom) : [] } };
    if (p) Object.assign(v, { texte: p.texte, pose: p.pose, pion: p.pion ?? null, votes: p.votes ?? null });
    else if (this.fin) Object.assign(v, { texte: X.FINS[this.fin] });
    else if (this.phase === 'debat') Object.assign(v, { texte: moi && !moi.mort ? this.texteDebat : "T'es *mort*. Tu sais tout, et tu fermes ta gueule." });
    else if (q) {
      const total = [...this.Q.values()].filter((o) => !o.libre); v.q = { type: q.type, texte: q.fait ? q.retour ?? X.ATTEND[this.k % X.ATTEND.length] : q.texte, cibles: q.cibles, options: q.options, nb: q.nb, sel: q.sel, fait: !!q.fait, fiche: !!q.fiche, bouton: q.bouton, prets: total.filter((o) => o.fait).length, total: total.length };
      if (q.meute) { v.q.marques = {}; for (const [i, o] of this.Q) if (o.meute && i !== id) for (const s of o.sel) v.q.marques[s] = (v.q.marques[s] ?? 0) + 1; }
    }
    return v;
  }
  // le rôle d'un mort ne s'affiche qu'une fois que le diable l'a dit
  aVenir(id) { return this.phase === 'recit' && this.pages.some((p) => p.cache === id); }
  vainqueur(j) { if (j.id === this.sado) return true; if (this.fin === 'couple') return !j.mort; if (this.fin === 'personne') return false; return (j.role === 'agresseur') === (this.fin === 'agresseurs'); }
}
