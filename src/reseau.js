// Les téléphones se parlent directement (WebRTC). Le service public de PeerJS ne sert qu'à les
// présenter l'un à l'autre à partir du code : pseudos et photos ne passent jamais par lui.
// L'hôte tient la liste des joueurs et la redistribue.
import Peer from 'peerjs';

export const LONGUEUR = 4, MAX = 12;
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ', PREFIXE = 'glandai-diablo-'; // sans I ni O, qu'on confond avec 1 et 0
const OPTIONS = { debug: 0, config: { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] } };
const BATTEMENT = 2000, SILENCE = 12000;
const hasard = (n, a) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (v) => a[v % a.length]).join('');
export const nettoyer = (s) => [...s.toUpperCase()].filter((c) => ALPHABET.includes(c)).slice(0, LONGUEUR).join('');

// Ce qui arrive d'un autre téléphone n'est jamais pris tel quel.
const texte = (s) => (typeof s === 'string' ? [...s.trim()].slice(0, 12).join('') : '') || 'Anonyme';
const photo = (s) => (typeof s === 'string' && s.length < 150000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s) ? s : null);
const lireEcran = (e) => ({ nom: String(e?.nom), jeu: String(e?.jeu), compo: e?.compo && typeof e.compo === 'object' ? e.compo : null });
const fiche = (j) => ({ id: String(j?.id ?? '').slice(0, 20), nom: texte(j?.nom), tete: photo(j?.tete) });

export class Partie {
  // `surListe(joueurs)` à chaque changement, `surFin(raison)` quand la partie s'arrête.
  // `surEcran({ nom, jeu })` quand l'hôte change d'écran.
  // `surVue(v)` : ce que l'hôte fait afficher à cet invité. `surCoup(id, c)` : ce qu'un invité a joué.
  constructor({ surListe, surFin, surEcran, surVue = () => {}, surCoup = () => {} }) { this.surListe = surListe; this.surFin = surFin; this.surEcran = surEcran; this.surVue = surVue; this.surCoup = surCoup; this.connus = new Map(); this.ecran = { nom: 'cellule', jeu: null }; this.joueurs = []; this.liens = new Map(); this.finie = false; this.hote = false; }

  /* ---------- Hôte ---------- */
  creer(moi) {
    this.hote = true; this.moi = 'hote'; this.joueurs = [{ id: 'hote', ...moi }];
    return new Promise((oui, non) => {
      const garde = setTimeout(() => non(new Error('reseau')), 12000);
      const essayer = (reste) => {
        this.code = hasard(LONGUEUR, ALPHABET); const p = this.peer = new Peer(PREFIXE + this.code, OPTIONS); let ouvert = false;
        p.on('open', () => { if (ouvert) return; ouvert = true; clearTimeout(garde); this.battre(); oui(this.code); });
        p.on('error', (e) => { if (ouvert) return; p.destroy(); if (e.type === 'unavailable-id' && reste) essayer(reste - 1); else { clearTimeout(garde); non(new Error('reseau')); } });
        // téléphone mis en veille : on se refait connaître sous le même code
        p.on('disconnected', () => setTimeout(() => { if (!this.finie && !p.destroyed && p.disconnected && ouvert) p.reconnect(); }, 1500));
        p.on('connection', (c) => this.accueillir(c));
      };
      essayer(5);
    });
  }
  accueillir(c) {
    let id = null;
    c.on('data', (m) => {
      if (m?.t === 'salut' && !id) {
        const cle = String(m.cle ?? '').slice(0, 40), ancien = [...this.liens].find(([, l]) => l.cle === cle);
        if (ancien) this.retirer(ancien[0], true); // le même joueur qui revient
        if (this.joueurs.length >= MAX) { c.send({ t: 'plein' }); setTimeout(() => c.close(), 800); return; }
        id = ancien ? ancien[0] : this.connus.get(cle) ?? hasard(8, ALPHABET); this.connus.set(cle, id); // il retrouve sa place, même parti un moment
        const j = { ...fiche(m), id };
        this.joueurs.push(j); this.liens.set(id, { c, cle, vu: Date.now() });
        c.send({ t: 'salon', toi: id, joueurs: this.joueurs, ecran: this.ecran }); this.diffuser({ t: 'arrive', joueur: j }, id); this.surListe(this.joueurs);
      }
      const l = this.liens.get(id); if (l?.c !== c) return; l.vu = Date.now(); if (m?.t === 'coup') this.surCoup(id, m.c);
    });
    const adieu = () => { if (id && this.liens.get(id)?.c === c) this.retirer(id); };
    c.on('close', adieu); c.on('error', adieu);
  }
  // Tous les téléphones affichent le même écran que l'hôte. `compo` : les cartes choisies pour le jeu.
  montrer(nom, jeu = null, compo = null) { if (!this.hote) return; this.ecran = { nom, jeu, compo }; this.diffuser({ t: 'ecran', ecran: this.ecran }); this.surEcran(this.ecran); }
  envoyer(id, m) { const l = this.liens.get(id); if (l?.c.open) l.c.send(m); }
  jouer(c) { if (this.lien?.open) this.lien.send({ t: 'coup', c }); }
  retirer(id, muet = false) {
    const l = this.liens.get(id); this.liens.delete(id); l?.c.close(); this.joueurs = this.joueurs.filter((j) => j.id !== id);
    this.diffuser({ t: 'part', id }); if (!muet) this.surListe(this.joueurs);
  }
  diffuser(m, sauf) { for (const [id, { c }] of this.liens) if (id !== sauf && c.open) c.send(m); }

  /* ---------- Invité ---------- */
  rejoindre(code, moi) {
    this.code = code; this.fiche = moi; this.cle = hasard(20, ALPHABET);
    return this.relier().then(() => { this.battre(); return code; });
  }
  relier() {
    return new Promise((oui, non) => {
      this.peer?.destroy(); const p = this.peer = new Peer(OPTIONS); let recu = false, trouve = false;
      const rate = (r) => { if (recu) return; recu = true; clearTimeout(garde); if (p === this.peer) p.destroy(); non(new Error(r)); };
      const garde = setTimeout(() => rate(trouve ? 'bloque' : 'reseau'), 12000);
      p.on('error', (e) => rate(e.type === 'peer-unavailable' ? 'inconnu' : 'reseau'));
      p.on('open', () => {
        trouve = true; const c = this.lien = p.connect(PREFIXE + this.code, { reliable: true });
        c.on('open', () => c.send({ t: 'salut', cle: this.cle, ...this.fiche }));
        c.on('data', (m) => {
          this.vu = Date.now(); if (c !== this.lien) return;
          if (m?.t === 'plein') rate('plein');
          else if (m?.t === 'fin') this.finir('fin');
          else if (m?.t === 'salon' && Array.isArray(m.joueurs)) { recu = true; clearTimeout(garde); this.moi = String(m.toi); this.joueurs = m.joueurs.slice(0, MAX).map(fiche); this.ecran = lireEcran(m.ecran); oui(); this.surListe(this.joueurs); this.surEcran(this.ecran); }
          else if (m?.t === 'ecran') { this.ecran = lireEcran(m.ecran); this.surEcran(this.ecran); }
          else if (m?.t === 'vue') this.surVue(m.v);
          else if (m?.t === 'arrive') { const j = fiche(m.joueur); this.joueurs = [...this.joueurs.filter((k) => k.id !== j.id), j].slice(0, MAX); this.surListe(this.joueurs); }
          else if (m?.t === 'part') { this.joueurs = this.joueurs.filter((k) => k.id !== m.id); this.surListe(this.joueurs); }
        });
        c.on('close', () => { if (recu && c === this.lien) this.renouer(); });
      });
    });
  }
  async renouer() {
    if (this.finie || this.renoue) return; this.renoue = true;
    for (let i = 0; i < 4 && !this.finie; i++) { try { await this.relier(); this.renoue = false; return; } catch { await new Promise((r) => setTimeout(r, 1500)); } }
    this.renoue = false; this.finir('perdu');
  }

  /* ---------- Commun ---------- */
  battre() {
    let avant = Date.now(); this.vu = avant;
    this.horloge = setInterval(() => {
      const t = Date.now(), veille = t - avant > 5000; avant = t; // l'écran était éteint : on ne punit personne pour ça
      if (this.hote) { if (veille) for (const l of this.liens.values()) l.vu = t; this.diffuser({ t: 'ping' }); for (const [id, l] of [...this.liens]) if (t - l.vu > SILENCE) this.retirer(id); } else if (!this.renoue) { if (veille) this.vu = t; if (this.lien?.open) this.lien.send({ t: 'ping' }); if (t - this.vu > SILENCE) this.renouer(); }
    }, BATTEMENT);
  }
  finir(raison) { if (this.finie) return; this.finie = true; clearInterval(this.horloge); const p = this.peer; if (this.hote) { this.diffuser({ t: 'fin' }); setTimeout(() => p?.destroy(), 400); } else p?.destroy(); if (raison) this.surFin(raison); }
}
