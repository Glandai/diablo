// Bouche-trou : chacun complète la même phrase en secret, les cartes sont montrées une par une, on vote pour la plus drôle.
// Ce module tourne sur le téléphone de l'hôte. Chaque téléphone reçoit sa vue (`vue(id)`) et renvoie des coups (`coup(id, c)`).
import * as X from './textes.js';

export const MIN = 3, LONGUEUR = 60, POINTS = { min: 1, max: 15, defaut: 5 };
// Le réglage choisi par l'hôte, remis dans les clous.
export const ajuster = (c) => ({ points: Math.max(POINTS.min, Math.min(POINTS.max, Math.round(+c?.points) || POINTS.defaut)) });
// Ce qu'un joueur a écrit : une seule ligne, sans nos signes de mise en forme, et pas trop long.
export const nettoyer = (s) => [...(typeof s === 'string' ? s : '').slice(0, 400).normalize('NFC').replace(/[*_\p{Cc}\p{Cf}]/gu, ' ').replace(/[“”]/g, '"').replace(/…/g, '...').replace(/\s+/g, ' ').trim()].slice(0, LONGUEUR).join('').trim();

export class Manches {
  constructor(joueurs, { compo = null, alea = Math.random, horloge = Date.now, surChange = () => {} } = {}) {
    Object.assign(this, { alea, horloge, surChange }); this.but = ajuster(compo).points; this.k = 0; this.numero = 0; this.paquet = [];
    this.J = joueurs.map(({ id, nom }) => ({ id, nom, points: 0, parti: false })); this.manche();
  }
  melanger(L) { const M = [...L]; for (let i = M.length - 1; i > 0; i--) { const j = Math.floor(this.alea() * (i + 1)); [M[i], M[j]] = [M[j], M[i]]; } return M; }
  j(id) { return this.J.find((j) => j.id === id); }
  noms(L) { const N = L.map((i) => X.crie(this.j(i)?.nom ?? '?')); return N.length > 1 ? N.slice(0, -1).join(', ') + ' et ' + N.at(-1) : N[0] ?? ''; }
  dire(nom, ...a) { const R = (this.reste ??= {}); if (!R[nom]?.length) R[nom] = this.melanger(X[nom]); const f = R[nom].pop(); return typeof f === 'function' ? f(...a) : f; }
  etape(phase, texte) { this.k++; this.phase = phase; this.texte = texte; this.faits = new Map(); this.surChange(); }

  /* ---------- Une manche ---------- */
  manche() {
    if (!this.paquet.length) this.paquet = this.melanger(X.PHRASES); this.phrase = this.paquet.pop(); this.numero++; this.cartes = []; this.gagnants = []; this.montree = 0; this.revote = false;
    this.actifs = new Set(this.J.filter((j) => !j.parti).map((j) => j.id)); this.etape('ecrire', this.dire('ECRIRE')); // ceux qui arrivent après attendent la manche suivante
  }
  // Ceux dont on attend encore une réponse. Un téléphone déconnecté ne bloque personne.
  attendus() { return this.phase === 'ecrire' || this.phase === 'voter' ? [...this.actifs].filter((id) => !this.j(id).parti && !this.faits.has(id) && (this.phase === 'ecrire' || this.cibles(id).length)) : []; }
  cibles(id) { return this.enLice.filter((c) => c.de !== id); }
  tic() {
    if (!/^(ecrire|voter)$/.test(this.phase) || this.attendus().length) return;
    if (this.phase === 'voter') return this.depouiller();
    this.cartes = this.melanger([...this.faits]).map(([de, texte], i) => ({ id: 'c' + i, de, texte, voix: 0 })); if (!this.cartes.length) return; this.etape('reveler', X.REVELER);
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
    if (this.phase === 'ecrire') { const t = nettoyer(c.texte); if (!t) return; this.faits.set(id, t); } else { if (!this.cibles(id).some((x) => x.id === c.carte)) return; this.faits.set(id, c.carte); }
    this.surChange(); this.tic();
  }
  // La liste des téléphones connectés a changé. Un nouveau venu joue dès la manche suivante.
  presents(liste) {
    for (const { id, nom } of liste) { const j = this.j(id); if (!j) this.J.push({ id, nom, points: 0, parti: false }); else j.parti = false; }
    for (const j of this.J) if (!liste.some((l) => l.id === j.id)) j.parti = true; this.surChange();
  }

  /* ---------- Ce que voit un téléphone ---------- */
  // Les auteurs ne partent qu'au résultat : avant, personne ne peut savoir qui a écrit quoi.
  vue(id) {
    const { phase } = this, bilan = phase === 'resultat' || phase === 'fin', A = this.attendus(), demande = A.includes(id), fait = this.faits.has(id), joue = this.actifs.has(id), compte = [...this.actifs].filter((i) => !this.j(i).parti);
    const C = phase === 'ecrire' ? [] : phase === 'reveler' ? [this.cartes[this.montree]] : phase === 'voter' ? this.enLice : this.cartes;
    const texte = demande || phase === 'reveler' || bilan ? this.texte : !joue ? X.RETARD : A.length && A.length < 3 ? X.TRAINE(this.noms(A)) : X.ATTEND;
    return { jeu: 'trous', k: this.k, phase, hote: id === 'hote', moi: id, numero: this.numero, but: this.but, phrase: this.phrase, texte, demande, fait, rang: this.montree + 1, sur: this.cartes.length, prets: compte.filter((i) => this.faits.has(i)).length, total: compte.length, revote: this.revote,
      reponse: phase === 'ecrire' ? this.faits.get(id) ?? '' : '', vote: phase === 'voter' ? this.faits.get(id) ?? null : null, gagnants: this.gagnants, champion: this.champion ?? null,
      cartes: C.map((c) => ({ id: c.id, texte: c.texte, mienne: c.de === id, ...(bilan ? { de: c.de, voix: c.voix } : {}) })), gens: this.J.filter((j) => !j.parti || j.points).map((j) => ({ id: j.id, nom: j.nom, points: j.points, parti: j.parti })) };
  }
}
