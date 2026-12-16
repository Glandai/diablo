// Un téléphone garde souvent l'ancienne page en mémoire. À l'ouverture et à chaque retour sur la page,
// on compare notre numéro à celui du site ; s'il a changé, on recharge.
const ICI = new URL(import.meta.url).searchParams.get('v'), CLE = 'diablo.maj';
let encours = false;
export async function verifier(libre) {
  if (!ICI || encours || document.hidden || !libre()) return; encours = true;
  try {
    const r = await fetch('version.txt?' + Date.now(), { cache: 'no-store' }), v = r.ok ? (await r.text()).trim() : '';
    if (/^\w{10}$/.test(v) && v !== ICI && Date.now() - Number(sessionStorage.getItem(CLE) ?? 0) > 20000) {
      await fetch(location.pathname, { cache: 'reload' }); // remplace la page gardée en mémoire
      if (libre()) { sessionStorage.setItem(CLE, Date.now()); location.reload(); return; } // une fois par 20 s au plus : jamais de boucle
    }
  } catch { /* hors ligne ou stockage bloqué : on joue avec ce qu'on a */ }
  encours = false;
}
