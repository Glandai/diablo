// Le banc d'essai (test.html) : une vraie partie, dont tous les joueurs sauf un sont des robots.
// L'hôte et chaque robot ont leur propre page ; elles se parlent dans le navigateur, sans réseau.
// Seul le vrai téléphone passe par WebRTC, comme dans une partie normale.
import { Partie } from './reseau.js';

const P = new URLSearchParams(location.search); export const BANC = P.get('essai');
const NOMS = ['Kévin', 'Brenda', 'Dylan', 'Cindy', 'Josiane', 'Gérard', 'Tatiana'], $ = (id) => document.getElementById(id);
const fil = BANC ? new BroadcastChannel('diablo-essai-' + P.get('salle')) : null, dire = (t, plus = {}) => fil.postMessage({ t, ...plus });

const REPONSES = ['un slip de rechange', 'la raclette', 'un pet foireux', 'mon ex', 'trois kilos de paprika', 'le slip de tonton', 'une saucisse tiède', 'un poney bourré', 'la belle-mère', 'un massage des pieds', 'une chaussette qui colle', 'mon historique de navigation', 'un concombre triste', 'le silence gênant', 'une andouillette sous cellophane', 'du gras', 'la moustache de mamie', "un lama en tenue de soirée qui me juge depuis l'entrée"];
function tronche(i) { // une tête vite faite, pour distinguer les robots
  const c = document.createElement('canvas'), x = c.getContext('2d'), peau = ['#e0aa80', '#a8694a', '#f0c8a4', '#c98a5e', '#7d4c36', '#e8b892', '#d29a70'][i], poil = ['#3a2010', '#1a1012', '#d8a03a', '#8a2c1c', '#8d8d92', '#4a3428', '#c8501e'][i]; c.width = c.height = 320;
  const rond = (X, Y, a, b, f) => { x.fillStyle = f; x.beginPath(); x.ellipse(X, Y, a, b, 0, 0, 7); x.fill(); }; x.fillStyle = peau; x.fillRect(0, 0, 320, 320); x.fillStyle = poil; x.fillRect(0, 0, 320, 78 + (i % 3) * 14);
  for (const s of [-1, 1]) { rond(160 + s * 46, 146, 25, 19 - (i % 3) * 4, '#fff'); rond(160 + s * 46 + 5, 148, 9, 9, '#120806'); x.save(); x.translate(160 + s * 46, 112); x.rotate(s * [0.3, -0.25, 0.1][i % 3]); x.fillRect(-28, -5, 56, 11); x.restore(); }
  rond(160, 188, 14, 19, 'rgba(60,20,10,.3)'); rond(160, 240, 42, [8, 20, 5][i % 3], '#4a1216'); if (i % 3 === 1) { x.fillStyle = '#fff'; x.fillRect(130, 224, 60, 9); } return c;
}

class Hote extends Partie {
  constructor(o) { super({ ...o, surListe: (l) => { dire('liste', { joueurs: l }); o.surListe(l); }, surEcran: (e) => { dire('ecran', { ecran: e }); o.surEcran(e); } }); this.vues = new Map(); this.robots = new Set(); fil.addEventListener('message', ({ data: m }) => this.entendre(m, o)); }
  async creer(moi) {
    await super.creer(moi); for (let i = 1; i < +P.get('n'); i++) { this.robots.add('robot' + i); this.joueurs.push({ id: 'robot' + i, nom: NOMS[i], tete: tronche(i).toDataURL('image/jpeg', 0.8) }); } dire('code', { code: this.code }); dire('liste', { joueurs: this.joueurs });
  }
  entendre(m, o) {
    if (m.t === 'bonjour' && this.code) { dire('salon', { a: m.de, joueurs: this.joueurs, ecran: this.ecran, code: this.code }); if (this.ecran.nom === 'jeu' && this.vues.has(m.de)) setTimeout(() => dire('vue', { a: m.de, v: this.vues.get(m.de) }), 300); }
    if (m.t === 'coup' && this.robots.has(m.de)) o.surCoup(m.de, m.c); if (m.t === 'lancer') { this.montrer('carte', m.jeu ?? 'club'); setTimeout(() => $('action').click(), 1800); }
  }
  envoyer(id, m) { super.envoyer(id, m); if (m.t === 'vue') this.vues.set(id, m.v); dire(m.t, { a: id, v: m.v }); this.role(id, m.v); }
  espionner(v) { this.role('hote', v); }
  role(id, v) { if (v?.jeu === 'roulette') dire('role', { id, role: 'joueur', mort: !!v.gens.find((j) => j.id === id)?.mort }); else if (v?.jeu === 'trous') dire('role', { id, points: v.gens.find((j) => j.id === id)?.points ?? 0 }); else if (v?.moi) dire('role', { id, role: v.moi.role, mort: v.moi.mort }); }
}
// Ce que voit un joueur, recopié depuis l'hôte.
class Miroir {
  constructor(o) { Object.assign(this, { o, moi: BANC, hote: false, joueurs: [], ecran: { nom: 'cellule', jeu: null }, code: '' }); }
  rejoindre() {
    return new Promise((oui) => {
      const demander = setInterval(() => dire('bonjour', { de: BANC }), 700); dire('bonjour', { de: BANC });
      fil.addEventListener('message', ({ data: m }) => {
        if (m.t === 'salon' && m.a === BANC && !this.code) { clearInterval(demander); Object.assign(this, { joueurs: m.joueurs, ecran: m.ecran, code: m.code }); oui(); }
        if (!this.code) return; if (m.t === 'liste') { this.joueurs = m.joueurs; this.o.surListe(m.joueurs); } if (m.t === 'ecran') { this.ecran = m.ecran; this.o.surEcran(m.ecran); } if (m.t === 'vue' && m.a === BANC) this.o.surVue(m.v);
      });
    });
  }
  jouer(c) { dire('coup', { de: BANC, c }); }
  montrer() {} finir() {}
}

// Le robot touche les vrais boutons de son écran, après avoir fait semblant de réfléchir.
function robot() {
  const regle = { robots: true, hote: true }, vu = (e) => e && !e.hidden && e.getBoundingClientRect().width > 0, h = (L) => L[(Math.random() * L.length) | 0], touche = (e) => e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); let cle = '', quand = 0, carte = '', vise = '';
  fil.addEventListener('message', ({ data: m }) => { if (m.t === 'regle') Object.assign(regle, m.regle); });
  setInterval(() => {
    if ($('salon').hidden || !$('salon').classList.contains('jeu-ouvert')) return; const t = performance.now(), a = $('action'), pied = vu(a) ? a.getAttribute('aria-label') : '', dit = $('annonce-texte').textContent, fiche = vu($('fiche')), options = vu($('options')) ? [...$('options').children].filter((b) => !b.disabled) : [], pions = vu($('pions')) ? [...$('pions').children].filter((b) => !b.disabled) : [];
    if (fiche && pied && a.disabled && carte !== 'vue') { carte = 'vue'; setTimeout(() => touche($('fiche')), 900); } if (!fiche) carte = '';
    const lot = vu($('lot')) ? [...$('lot').children].filter((b) => !b.disabled) : [];
    const hote = /LA SUITE|ON VOTE|SUIVANTE|PASSER AU VOTE|ON RECHARGE|LE GAGNANT/.test(pied), k = hote ? pied + dit : [fiche, options.length, pied, pions.length, pied === 'ENVOYER' ? $('carte-trou').ariaLabel : ''].join(); if (k !== cle) { cle = k; quand = t + (pied === 'ON VOTE' ? 14000 : hote ? 5500 : fiche ? 4500 + Math.random() * 3000 : 2500 + Math.random() * 4000); } if (t < quand) return;
    if (hote) { if (regle.hote) a.click(); return; } if (!regle.robots || !BANC.startsWith('robot') && BANC !== 'hote') return;
    if (pied === 'ENVOYER') { if (a.disabled) { const e = $('reponse'); e.value = h(REPONSES); e.dispatchEvent(new Event('input', { bubbles: true })); quand = t + 1200; } else a.click(); } else if (pied === 'VOTER' || pied === 'JOUER') { if (a.disabled) { if (lot.length) h(lot).click(); quand = t + 900; } else a.click(); }
    else if (fiche) { if (!a.disabled) a.click(); } else if (options.length) h(options).click(); else if (pied === 'VALIDER') { if (a.disabled) { const L = pions.filter((b) => b.getAttribute('aria-pressed') !== 'true'); if (L.length) touche(h(L)); quand = t + 900; } else a.click(); } else if (pied === 'VOTE BLANC' && pions.length && Math.random() < 0.85) { touche(h(pions)); quand = t + 900; } else if (pied === 'TIRER SUR MOI' && vu($('cibles')) && cle !== vise) { vise = cle; if (Math.random() < 0.45) h([...$('cibles').children]).click(); quand = t + 800; } else if (pied && pied !== 'CHOIX DES JEUX' && !a.disabled) a.click();
  }, 250);
}
export async function demarrer(salon) {
  salon.brancher(BANC === 'hote' ? Hote : Miroir); robot(); const i = BANC === 'hote' ? 0 : 1;
  try { await salon.entrer(i ? 'TEST' : '', { nom: NOMS[0], dessin: i ? null : tronche(0) }); } catch (e) { dire('rate', { raison: e.message }); }
}
