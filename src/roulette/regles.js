// La roulette russe : un revolver à six coups, une balle. Il passe de main en main autour de la table.
// À son tour, on tire sur soi, ou on vise quelqu'un. Viser et tomber sur du vide : au tour suivant, on tire deux fois sur soi.
// Chaque mort boit un shot, on recharge, et ça continue jusqu'au dernier vivant.
// Ce module tourne sur le téléphone de l'hôte. Chaque téléphone reçoit sa vue (`vue(id)`) et renvoie des coups (`coup(id, c)`).
import * as X from './textes.js';

export const MIN = 2, BARILLET = 6, MORTS = 8; // MORTS : le nombre de façons de mourir (voir scene.js)
export const ajuster = () => ({}); // pas de réglage
// Combien de temps dure chaque moment, en millisecondes.
export const DUREE = { tir: 2600, clic: 1500, mort: 4200 };

export class Roulette {
  constructor(joueurs, { alea = Math.random, horloge = Date.now, surChange = () => {} } = {}) {
    Object.assign(this, { alea, horloge, surChange }); this.k = 0; this.reste = {};
    this.J = this.melanger(joueurs.map(({ id, nom }) => ({ id, nom, mort: false, parti: false, doubles: 0, fin: null }))); // on tire les places au hasard
    this.morts = 0; this.tireur = this.J[0].id; this.recharger(); this.choix(X.premier(this.J[0].nom));
  }
  melanger(L) { const M = [...L]; for (let i = M.length - 1; i > 0; i--) { const j = Math.floor(this.alea() * (i + 1)); [M[i], M[j]] = [M[j], M[i]]; } return M; }
  j(id) { return this.J.find((j) => j.id === id); }
  dire(nom, ...a) { const R = this.reste; if (!R[nom]?.length) R[nom] = this.melanger(X[nom]); const f = R[nom].pop(); return typeof f === 'function' ? f(...a) : f; }
  etape(phase, texte) { this.k++; this.phase = phase; this.texte = texte; this.depuis = this.horloge(); this.surChange(); }
  vivants() { return this.J.filter((j) => !j.mort && !j.parti); }
  // Une balle dans une des six chambres ; on fait tourner une fois, puis chaque coup avance d'une chambre.
  // Les façons de mourir sortent d'un sac : pas deux fois la même avant d'avoir vu toutes les autres.
  facon() { if (!this.sac?.length) { this.sac = Array.from({ length: MORTS }, (_, i) => i); for (let i = MORTS - 1; i > 0; i--) { const k = Math.floor(this.alea() * (i + 1)); [this.sac[i], this.sac[k]] = [this.sac[k], this.sac[i]]; } } return this.sac.pop(); }
  recharger() { this.balle = Math.floor(this.alea() * BARILLET); this.coups = 0; }
  // Le joueur suivant, dans l'ordre de la table, après `id`.
  apres(id) { const i = this.J.findIndex((j) => j.id === id), n = this.J.length; for (let d = 1; d <= n; d++) { const j = this.J[(i + d) % n]; if (!j.mort && !j.parti) return j; } return null; }

  /* ---------- Un tour ---------- */
  choix(texte) {
    const t = this.j(this.tireur); this.cible = null; this.issue = null;
    this.etape('choix', texte ?? (t.doubles ? this.dire('PUNI', t.nom, t.doubles) : this.dire('TOUR', t.nom)));
  }
  coup(id, c) {
    if (this.phase !== 'choix' || id !== this.tireur || c?.k !== this.k) return; const t = this.j(id), vise = typeof c.cible === 'string' ? this.j(c.cible) : null;
    if (!vise || vise.mort || vise.parti || (t.doubles && vise.id !== id)) return; // puni : pas le choix
    this.tirer(t, vise);
  }
  tirer(t, vise) {
    const pan = this.coups === this.balle; this.coups++; this.cible = vise.id; this.issue = pan ? 'pan' : 'clic';
    if (pan) { vise.mort = true; vise.fin = { par: t.id, quand: this.morts, comment: this.facon(), graine: Math.floor(this.alea() * 1e6) }; this.morts++; }
    this.etape('tir', vise.id === t.id ? this.dire('SUSPENSE_SOI', t.nom) : this.dire('SUSPENSE_VISE', t.nom, vise.nom));
  }
  // Le temps passe : le coup part, on constate, on passe le flingue.
  tic() {
    const d = this.horloge() - this.depuis, t = this.j(this.tireur), v = this.j(this.cible);
    if (this.phase === 'tir' && d >= DUREE.tir) {
      if (this.issue === 'clic') { if (v.id === t.id) { if (t.doubles) t.doubles--; } else t.doubles = 2; return this.etape('clic', v.id === t.id ? (t.doubles ? this.dire('ENCORE', t.nom) : this.dire('VIDE_SOI', t.nom)) : this.dire('VIDE_VISE', t.nom, v.nom)); }
      t.doubles = 0; return this.etape('mort', v.id === t.id ? this.dire('MORT_SOI', v.nom) : this.dire('MORT_VISE', t.nom, v.nom));
    }
    if (this.phase === 'clic' && d >= DUREE.clic) return this.passer(t.doubles && v.id === t.id ? t : null);
    if (this.phase === 'mort' && d >= DUREE.mort && !this.shot) { this.shot = true; this.texte = this.dire('SHOT', v.nom); this.k++; this.surChange(); }
  }
  // Après un mort, l'hôte recharge quand tout le monde a bu.
  suite() { if (this.phase !== 'mort' || !this.shot) return; this.shot = false; this.recharger(); this.passer(); }
  passer(garder = null) {
    if (this.vivants().length < 2) return this.finir(); const t = garder ?? this.apres(this.tireur); this.tireur = t.id;
    if (!garder) this.choix(); else this.choix(this.dire('ENCORE', t.nom));
  }
  finir() { const g = this.vivants()[0]; this.gagnant = g?.id ?? null; this.etape('fin', g ? this.dire('FIN', g.nom) : X.PERSONNE); }
  // Un téléphone qui s'en va : il quitte la table, et s'il tenait le flingue, il le passe.
  presents(ids) {
    let change = false; for (const j of this.J) { const p = !ids.includes(j.id); if (p !== j.parti) { j.parti = p; change = true; } } if (!change || this.phase === 'fin') return;
    if (this.vivants().length < 2 && this.phase !== 'mort') return this.finir();
    if (this.j(this.tireur).parti && this.phase === 'choix') return this.passer(); this.k++; this.surChange();
  }

  /* ---------- Ce que voit chacun ---------- */
  vue(id) {
    const moi = this.j(id), t = this.j(this.tireur);
    return {
      jeu: 'roulette', k: this.k, phase: this.phase, texte: this.texte, hote: id === 'hote', moi: id, depuis: this.horloge() - this.depuis,
      // pendant que le coup part, personne ne sait encore qui est mort
      gens: this.J.map(({ id, nom, mort, parti, doubles, fin }) => (mort && this.phase === 'tir' && id === this.cible ? { id, nom, mort: false, parti, doubles } : { id, nom, mort, parti, doubles, ...(fin ? { fin } : {}) })),
      tireur: this.tireur, cible: this.cible, issue: this.phase === 'tir' ? null : this.issue, coups: this.coups, chambres: BARILLET, shot: !!this.shot,
      demande: this.phase === 'choix' && id === this.tireur && !!moi && !moi.mort, puni: t?.doubles ?? 0, gagnant: this.gagnant ?? null,
    };
  }
}
