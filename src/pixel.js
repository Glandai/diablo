// Taille d'un « pixel » du rendu : environ 1 px CSS, soit 2 à 3 points d'écran sur un
// téléphone. Assez pour sentir la trame, pas assez pour abîmer le dessin.
const dpr = Math.max(1, window.devicePixelRatio || 1);
export const PIXEL = Math.round(dpr) / dpr;

// Prépare un canvas de l × h px CSS, rendu à la résolution du pixel.
export function toile(canvas, l, h) {
  const w = Math.max(1, Math.round(l / PIXEL)), e = Math.max(1, Math.round(h / PIXEL));
  if (canvas.width !== w || canvas.height !== e) { canvas.width = w; canvas.height = e; canvas.style.width = w * PIXEL + 'px'; canvas.style.height = e * PIXEL + 'px'; }
  const x = canvas.getContext('2d'); x.setTransform(1 / PIXEL, 0, 0, 1 / PIXEL, 0, 0); x.clearRect(0, 0, l + 4, h + 4); x.lineCap = x.lineJoin = 'round';
  return x;
}
