// Bouche-trou : chacun écrit trois cartes, elles sont mélangées au paquet et distribuées. Puis, à chaque manche, chacun joue en secret
// une carte de sa main dans la même phrase, les cartes sont montrées une par une, on vote pour la plus drôle.
// Ce module tourne sur le téléphone de l'hôte. Chaque téléphone reçoit sa vue (`vue(id)`) et renvoie des coups (`coup(id, c)`).
import * as X from './textes.js';
import { CARTES } from './cartes.js';

export const MIN = 3, LONGUEUR = 40, MAIN = 4, AECRIRE = X.ATELIER.length, POINTS = { min: 1, max: 15, defaut: 5 };
// Le réglage choisi par l'hôte, remis dans les clous.
export const ajuster = (c) => ({ points: Math.max(POINTS.min, Math.min(POINTS.max, Math.round(+c?.points) || POINTS.defaut)) });
// Ce qu'un joueur a écrit : une seule ligne, sans nos signes de mise en forme, et pas trop long.
export const nettoyer = (s) => [...(typeof s === 'string' ? s : '').slice(0, 400).normalize('NFC').replace(/[*_\p{Cc}\p{Cf}]/gu, ' ').replace(/[“”]/g, '"').replace(/…/g, '...').replace(/\s+/g, ' ').trim()].slice(0, LONGUEUR).join('').replace(/[\s.]+$/, '');
// La carte dans la phrase : [avant, carte, après]. « à le » devient « au », « que une » devient « qu'une ».
export function assembler(phrase, carte) {
  let [a, b = ''] = String(phrase).split('___'), c = carte; const m = /(^|\s)(à|de|que) $/i.exec(a); if (!c || !m) return [a, c, b];
  const mot = m[2].toLowerCase(), sans = a.slice(0, a.length - mot.length - 1), K = mot === 'à' ? [[/^le /i, 'au '], [/^les /i, 'aux ']] : mot === 'de' ? [[/^(le|du) /i, 'du '], [/^les /i, 'des '], [/^des /i, 'de '], [/^de /i, 'de '], [/^(?=[aeiouyéèêàâîôû])/i, "d'"]] : [[/^(?=[aeiouyéèêàâîôû])/i, "qu'"]];
  for (const [r, par] of K) if (r.test(c)) return [sans, c.replace(r, par), b]; return [a, c, b];
}
// Une carte qui commence par un petit mot (ou un prénom, ou tonton) entre dans presque toutes les phrases.
export const entre = (s) => /^(l['’]|d['’]|quelqu|(une?|les?|la|des?|du|[mts](on|a|es)|[nv](otre|os)|leurs?|ce(t|tte|s)?|deux|trois|quatre|cinq|dix|cent|mille|plusieurs|\d+|rien|tout|toute|tous|moi|toi|nous|vous|lui|elle|mamie|papi|maman|papa|tonton|tata)(?![\p{L}]))/iu.test(s) || /^\p{Lu}\p{Ll}/u.test(s);

export class Manches {
  constructor(joueurs, { compo = null, alea = Math.random, horloge = Date.now, surChange = () => {} } = {}) {
    Object.assign(this, { alea, horloge, surChange }); this.but = ajuster(compo).points; this.k = 0; this.numero = 0; this.paquet = [];
    this.J = joueurs.map(({ id, nom }) => ({ id, nom, points: 0, parti: false, main: [] })); this.pile = []; this.defausse = []; this.ecrites = new Map(); this.cartes = []; this.gagnants = []; this.montree = 0; this.revote = false; this.actifs = new Set(this.J.map((j) => j.id)); this.etape('atelier', '');
  }
  melanger(L) { const M = [...L]; for (let i = M.length - 1; i > 0; i--) { const j = Math.floor(this.alea() * (i + 1)); [M[i], M[j]] = [M[j], M[i]]; } return M; }
  j(id) { return this.J.find((j) => j.id === id); }
  noms(L) { const N = L.map((i) => X.crie(this.j(i)?.nom ?? '?')); return N.length > 1 ? N.slice(0, -1).join(', ') + ' et ' + N.at(-1) : N[0] ?? ''; }
  dire(nom, ...a) { const R = (this.reste ??= {}); if (!R[nom]?.length) R[nom] = this.melanger(X[nom]); const f = R[nom].pop(); return typeof f === 'function' ? f(...a) : f; }
  etape(phase, texte) { this.k++; this.phase = phase; this.texte = texte; this.faits = new Map(); this.surChange(); }

  /* ---------- Le paquet ---------- */
  // Les cartes des joueurs sortent tout de suite : elles sont mélangées à celles des premières mains, le reste du paquet vient dessous.
  melangerPaquet() {
    let n = 0; const perso = [...this.ecrites].flatMap(([de, L]) => L.map((texte) => ({ id: n++, texte, de }))), jeu = this.melanger(CARTES).map((texte) => ({ id: n++, texte, de: null }));
    const avec = Math.max(0, this.J.length * (MAIN + 1) - perso.length); this.pile = [...jeu.slice(avec), ...this.melanger([...perso, ...jeu.slice(0, avec)])];
  }
  // Personne ne pioche une carte qu'il a écrite, sauf s'il ne reste que ça.
  piocher(j) {
    while (j.main.length < MAIN) {
      if (!this.pile.some((c) => c.de !== j.id)) { this.pile.push(...this.melanger(this.defausse)); this.defausse = []; } if (!this.pile.length) return;
      let i = this.pile.length - 1; while (i >= 0 && this.pile[i].de === j.id) i--; j.main.push(...this.pile.splice(i < 0 ? this.pile.length - 1 : i, 1));
    }
  }

  /* ---------- Une manche ---------- */
  manche() {
    if (!this.paquet.length) this.paquet = this.melanger(X.PHRASES); this.phrase = this.paquet.pop(); this.numero++; this.cartes = []; this.gagnants = []; this.montree = 0; this.revote = false;
    this.actifs = new Set(this.J.filter((j) => !j.parti).map((j) => j.id)); for (const j of this.J) if (!j.parti) this.piocher(j); this.etape('jouer', this.dire('JOUER')); // ceux qui arrivent après attendent la manche suivante
  }
  // Ceux dont on attend encore une réponse. Un téléphone déconnecté ne bloque personne.
  attendus() { return /^(atelier|jouer|voter)$/.test(this.phase) ? [...this.actifs].filter((id) => !this.j(id).parti && !this.faits.has(id) && (this.phase !== 'voter' || this.cibles(id).length)) : []; }
  cibles(id) { return this.enLice.filter((c) => c.de !== id); }
  tic() {
    if (!/^(atelier|jouer|voter)$/.test(this.phase) || this.attendus().length) return;
    if (this.phase === 'voter') return this.depouiller(); if (this.phase === 'atelier') { this.melangerPaquet(); return this.manche(); }
    if (!this.faits.size) return; this.cartes = this.melanger([...this.faits]).map(([de, carte], i) => ({ id: 'c' + i, de, texte: carte.texte, voix: 0 }));
    for (const [id, carte] of this.faits) { const j = this.j(id); j.main = j.main.filter((c) => c !== carte); this.defausse.push(carte); } this.etape('reveler', X.REVELER);
  }
  // L'hôte passe à la suite.
  suite() {
    if (this.phase === 'reveler') { if (this.montree < this.cartes.length - 1) { this.montree++; return this.etape('reveler', X.REVELER); } if (this.cartes.length < 2) return this.manche(); this.enLice = this.cartes; return this.etape('voter', X.VOTER); }
    if (this.phase === 'resultat') this.manche();
  }
  depouiller() {
    for (const c of this.enLice) c.voix = [...this.faits.values()].filter((v) => v === c.id).length;
    const max = Math.max(...this.enLice.map((c) => c.voix)), tete = max ? this.enLice.filter((c) => c.voix === max) : [];
    // Égalité : on revote entre les premiers. S'ils sont encore à égalité, ils marquent tous.
    if (tete.length > 1 && !this.revote) { this.revote = true; this.enLice = tete; return this.etape('voter', X.EGALITE(tete.length)); }
    this.gagnants = tete.map((c) => c.id); for (const c of tete) this.j(c.de).points++;
    const noms = this.noms(tete.map((c) => c.de)), haut = Math.max(...this.J.map((j) => j.points)), premiers = this.J.filter((j) => j.points === haut);
    if (haut >= this.but && premiers.length === 1) { this.champion = premiers[0].id; return this.etape('fin', this.dire('FIN', X.crie(premiers[0].nom))); }
    this.etape('resultat', !tete.length ? X.PERSONNE : haut >= this.but ? X.PROLONGATION(this.noms(premiers.map((j) => j.id))) : tete.length > 1 ? X.PARTAGE(noms) : this.dire('GAGNE', noms));
  }
  coup(id, c) {
    if (c?.k !== this.k || !this.attendus().includes(id)) return;
    if (this.phase === 'atelier') { const t = nettoyer(c.texte), L = this.ecrites.get(id) ?? []; if (!t || c.n !== L.length) return; this.ecrites.set(id, [...L, t]); if (L.length + 1 === AECRIRE) this.faits.set(id, true); } // `n` : un double envoi ne compte qu'une fois
    else if (this.phase === 'jouer') { const x = this.j(id).main.find((m) => m.id === c.carte); if (!x) return; this.faits.set(id, x); } else { if (!this.cibles(id).some((x) => x.id === c.carte)) return; this.faits.set(id, c.carte); }
    this.surChange(); this.tic();
  }
  // La liste des téléphones connectés a changé. Un nouveau venu joue dès la manche suivante.
  presents(liste) {
    for (const { id, nom } of liste) { const j = this.j(id); if (!j) this.J.push({ id, nom, points: 0, parti: false, main: [] }); else j.parti = false; }
    for (const j of this.J) if (!liste.some((l) => l.id === j.id)) j.parti = true; this.surChange();
  }

  /* ---------- Ce que voit un téléphone ---------- */
  // Les auteurs ne partent qu'au résultat : avant, personne ne peut savoir qui a joué quoi.
  vue(id) {
    const { phase } = this, bilan = phase === 'resultat' || phase === 'fin', A = this.attendus(), demande = A.includes(id), fait = this.faits.has(id), joue = this.actifs.has(id), compte = [...this.actifs].filter((i) => !this.j(i).parti);
    const E = this.ecrites.get(id) ?? [], C = phase === 'atelier' || phase === 'jouer' ? [] : phase === 'reveler' ? [this.cartes[this.montree]] : phase === 'voter' ? this.enLice : this.cartes;
    const texte = phase === 'atelier' && joue ? (demande ? X.ATELIER[E.length].texte : X.PRET) : demande || phase === 'reveler' || bilan ? this.texte : !joue ? X.RETARD : A.length && A.length < 3 ? X.TRAINE(this.noms(A)) : X.ATTEND;
    return { jeu: 'trous', k: this.k, phase, hote: id === 'hote', moi: id, numero: this.numero, but: this.but, phrase: this.phrase ?? '', ecrites: E.length, main: phase === 'jouer' && joue ? this.j(id).main.filter((c) => c !== this.faits.get(id)).map(({ id, texte }) => ({ id, texte })) : [], joue,
      paquet: phase === 'atelier' ? compte.reduce((n, i) => n + (this.ecrites.get(i)?.length ?? 0), 0) : phase === 'jouer' ? compte.filter((i) => this.faits.has(i)).length : 0, // les cartes posées sur la table
      texte, demande, fait, rang: this.montree + 1, sur: this.cartes.length, prets: compte.filter((i) => this.faits.has(i)).length, total: compte.length, revote: this.revote,
      reponse: phase === 'atelier' ? E.at(-1) ?? '' : phase === 'jouer' ? this.faits.get(id)?.texte ?? '' : '', vote: phase === 'voter' ? this.faits.get(id) ?? null : null, gagnants: this.gagnants, champion: this.champion ?? null,
      cartes: C.map((c) => ({ id: c.id, texte: c.texte, mienne: c.de === id, ...(bilan ? { de: c.de, voix: c.voix } : {}) })), gens: this.J.filter((j) => !j.parti || j.points).map((j) => ({ id: j.id, nom: j.nom, points: j.points, parti: j.parti })) };
  }
}
