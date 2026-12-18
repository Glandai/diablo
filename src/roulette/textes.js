// Ce que dit le diable pendant la roulette. *mot* : crié. Un nom passe toujours par `crie`.
export const crie = (n) => `*${String(n ?? '?').replaceAll('*', '').trim().replaceAll(/\s+/g, '* *')}*`;
export const premier = (n) => `Une *balle*, six trous. ${crie(n)} commence. Sur toi, ou sur un pote ?`;
export const PERSONNE = 'Plus *personne*. Bravo, bande de lâches.';
export const TOUR = [
  (n) => `${crie(n)}, le flingue est à toi. Toi, ou quelqu'un ?`,
  (n) => `À toi, ${crie(n)}. Vise bien, ou vise-toi.`,
  (n) => `${crie(n)}, choisis. Ta tête ou celle d'un autre.`,
  (n) => `Le flingue passe à ${crie(n)}. Tremble pas, ça se voit.`,
  (n) => `${crie(n)}, c'est ton tour de jouer avec ta vie.`,
];
export const PUNI = [
  (n, d) => `${crie(n)}, t'as raté ton coup. Maintenant, *${d === 2 ? 'deux fois' : 'encore une'}* sur ta gueule.`,
  (n, d) => `${crie(n)} a voulu faire le malin. *${d === 2 ? 'Deux coups' : 'Un coup'}* dans ta tempe, pas le choix.`,
];
export const ENCORE = [(n) => `Encore *une*, ${crie(n)}. Sur toi.`, (n) => `T'as eu chaud, ${crie(n)}. *Remets-en* une.`];
export const SUSPENSE_SOI = [(n) => `${crie(n)} se colle le canon sur la *tempe*...`, (n) => `${crie(n)} ferme les yeux. *Ça transpire*...`, (n) => `${crie(n)} appuie *doucement*...`];
export const SUSPENSE_VISE = [(t, v) => `${crie(t)} braque ${crie(v)}...`, (t, v) => `${crie(t)} vise la tronche de ${crie(v)}...`, (t, v) => `${crie(v)}, ${crie(t)} te tient en joue. *Prie*.`];
export const VIDE_SOI = [(n) => `*Clic*. ${crie(n)} survit. Dommage.`, (n) => `*Clic*. Respire, ${crie(n)}. T'as pissé un peu, non ?`, (n) => `*Clic*. ${crie(n)} vit. Personne voulait ça.`];
export const VIDE_VISE = [(t, v) => `*Clic*. Raté, ${crie(t)}. Tu le paieras : *deux coups* pour toi au prochain tour.`, (t, v) => `*Clic*. ${crie(v)} respire. ${crie(t)}, prépare ta tempe : *deux fois*.`];
export const MORT_SOI = [(n) => `*PAN*. ${crie(n)} a repeint le plafond.`, (n) => `*PAN*. Cervelle partout. Merci ${crie(n)}.`, (n) => `*PAN*. ${crie(n)} s'est fait sauter le caisson.`, (n) => `*PAN*. Y avait pas grand-chose dedans, ${crie(n)}.`];
export const MORT_VISE = [(t, v) => `*PAN*. ${crie(t)} a explosé ${crie(v)}.`, (t, v) => `*PAN*. ${crie(v)} est en morceaux. Joli tir, ${crie(t)}.`, (t, v) => `*PAN*. ${crie(t)} a fait le ménage : adieu ${crie(v)}.`];
export const SHOT = [(n) => `${crie(n)}, t'es plus de ce monde : *cul sec*, ton shot. L'hôte recharge.`, (n) => `Un *shot* pour le cadavre. Bois, ${crie(n)}. L'hôte recharge.`, (n) => `${crie(n)}, bois ton *shot*. Les morts aussi trinquent.`];
export const FIN = [(n) => `${crie(n)} tient encore *debout*. Le reste, à la morgue.`, (n) => `${crie(n)} *gagne*. Va falloir nettoyer.`];
