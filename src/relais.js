// Liaison de secours. Certains réseaux (4G, box, Wi-Fi d'hôtel) refusent que deux téléphones se parlent en direct.
// Les messages passent alors par un salon privé chez Supabase, chiffrés de bout en bout : l'invité tire au sort le nom
// du salon et la clé, et les donne à l'hôte par l'annuaire PeerJS. Supabase ne voit passer que du charabia.
// `Relais` s'utilise comme une liaison PeerJS : open, send, close, on('open' | 'data' | 'close').
const HOTE = 'pvzoadxmtarwmmypwtwl.supabase.co', CLE = 'sb_publishable_cCbqGtgZlBV_rGgdrH2vTw_iVZ5LIcK'; // clé publique, faite pour être visible
const SERVICE = `wss://${HOTE}/realtime/v1/websocket?vsn=1.0.0&apikey=${CLE}`;
const MORCEAU = 120000, COEUR = 25000; // 256 Ko au plus par message

const enTexte = (o) => { let s = ''; for (let i = 0; i < o.length; i += 8192) s += String.fromCharCode(...o.subarray(i, i + 8192)); return btoa(s); };
const enOctets = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const tirer = (n) => enTexte(crypto.getRandomValues(new Uint8Array(n))).replace(/[+/=]/g, (c) => ({ '+': '-', '/': '_' })[c] ?? '');

// Le projet gratuit s'endort après 7 jours sans activité : chaque partie créée le secoue, en plus du réveil quotidien (.github/workflows/reveil.yml).
export const reveiller = () => { fetch(`https://${HOTE}/rest/v1/rpc/reveil`, { method: 'POST', headers: { apikey: CLE, 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {}); };
export const possible = () => !!globalThis.crypto?.subtle && !!globalThis.WebSocket;
export const inviter = () => (possible() ? { salon: tirer(18), cle: enTexte(crypto.getRandomValues(new Uint8Array(32))) } : null);
// Ce qui arrive d'un autre téléphone n'est jamais pris tel quel.
export const valable = (i) => possible() && /^[\w-]{24}$/.test(i?.salon) && /^[A-Za-z0-9+/]{43}=$/.test(i?.cle);

/* ---------- Une seule connexion par téléphone, partagée par toutes ses liaisons ---------- */
let prise = null, numero = 0; const abonnes = new Map();
const ecrire = (topic, event, payload) => { if (prise?.readyState === 1) prise.send(JSON.stringify({ topic, event, payload, ref: String(++numero), join_ref: topic })); };
const adherer = (t) => ecrire(t, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, private: false } });
let attente = null; // le minuteur d'un battement sans réponse
// Après une veille, une connexion peut être morte sans le dire : sans réponse en 5 s, on la coupe et chacun refait sa liaison.
export function ausculter() { const p = prise; if (p?.readyState !== 1 || attente) return; ecrire('phoenix', 'heartbeat', {}); attente = setTimeout(() => { attente = null; couper(p); }, 5000); }
function couper(p) { if (prise !== p) return; prise = null; clearTimeout(attente); attente = null; clearInterval(p.coeur); p.onclose = p.onmessage = null; p.close(); for (const r of [...abonnes.values()]) r.tomber(); }
function brancher() {
  if (prise) return; const p = prise = new WebSocket(SERVICE); p.coeur = setInterval(ausculter, COEUR); setTimeout(() => { if (p.readyState === 0) couper(p); }, 10000);
  p.onopen = () => { for (const t of abonnes.keys()) adherer(t); };
  p.onmessage = ({ data }) => {
    let m; try { m = JSON.parse(data); } catch { return; } clearTimeout(attente); attente = null; const r = abonnes.get(m.topic); if (!r) return;
    if (m.event === 'phx_reply' && !r.pret) { if (m.payload?.status === 'ok') r.arriver(); else r.tomber(); } else if (m.event === 'broadcast') r.entendre(m.payload?.payload); else if (m.event === 'phx_error' || m.event === 'phx_close') r.tomber();
  };
  p.onclose = () => couper(p);
}

export class Relais {
  constructor({ salon, cle }, role) {
    this.relais = true; this.open = false; this.pret = false; this.fini = false; this.topic = 'realtime:diablo-' + salon; this.role = role; this.envoyes = this.recus = 0; this.tampon = ''; this.suites = { open: [], data: [], close: [], error: [] };
    // on chiffre et on déchiffre dans l'ordre, un message après l'autre
    this.sortie = this.entree = crypto.subtle.importKey('raw', enOctets(cle), 'AES-GCM', false, ['encrypt', 'decrypt']).then((k) => { this.cle = k; });
    abonnes.set(this.topic, this); if (prise?.readyState === 1) adherer(this.topic); else brancher();
  }
  on(e, f) { this.suites[e].push(f); return this; }
  dire(e, x) { for (const f of this.suites[e]) f(x); }
  // Le premier arrivé parle dans le vide, le second est entendu, et le premier lui répond.
  arriver() { this.pret = true; this.poster({ o: 1 }); }
  // Le rôle et le numéro sont scellés avec le message : impossible de le rejouer ou de le renvoyer à son auteur.
  sceau(role, n) { return new TextEncoder().encode(role + n); }
  poster(m) {
    this.sortie = this.sortie.then(async () => {
      if (this.fini) return; const n = m.o ? 'o' : ++this.envoyes, iv = crypto.getRandomValues(new Uint8Array(12));
      const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: this.sceau(this.role, n) }, this.cle, new TextEncoder().encode(JSON.stringify(m)))), s = enTexte(c), v = enTexte(iv);
      for (let i = 0; i < s.length; i += MORCEAU) ecrire(this.topic, 'broadcast', { type: 'broadcast', event: 'm', payload: { r: this.role, n, v, d: s.slice(i, i + MORCEAU), fin: i + MORCEAU >= s.length } });
    }).catch(() => this.tomber());
  }
  entendre(p) {
    if (!p || p.r === this.role || typeof p.d !== 'string') return;
    this.entree = this.entree.then(async () => {
      if (this.fini) return; if (this.tampon.length > 4e6) return this.tomber(); this.tampon += p.d; if (!p.fin) return; const s = this.tampon; this.tampon = '';
      let m; try { m = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: enOctets(p.v), additionalData: this.sceau(String(p.r), p.n) }, this.cle, enOctets(s)))); } catch { return; } // pas pour nous, ou abîmé
      if (m.o) { if (!this.open) { this.open = true; this.poster({ o: 1 }); this.dire('open'); } return; }
      if (p.n !== ++this.recus) return this.tomber(); // un message s'est perdu : on refait la liaison plutôt que de jouer de travers
      if (m.x) return this.tomber(); this.dire('data', m.m);
    }).catch((e) => { console.error(e); this.tomber(); });
  }
  send(m) { if (this.open) this.poster({ m }); }
  close() { if (this.fini) return; if (this.open) { this.poster({ x: 1 }); this.open = false; this.sortie.then(() => this.tomber()); } else this.tomber(); }
  tomber() {
    if (this.fini) return; this.fini = true; this.open = false; abonnes.delete(this.topic); ecrire(this.topic, 'phx_leave', {}); this.dire('close');
    if (!abonnes.size && prise) couper(prise);
  }
}
