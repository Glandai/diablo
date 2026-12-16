// Chaque réplique va avec une des 5 positions. *Entre étoiles* : crié, en gros et en rouge.
export const REPLIQUES = [
  ['accueil', 'Bienvenue en *enfer* ! Laissez votre dignité au vestiaire.'],
  ['accueil', 'Entre, entre ! La sortie ? *Quelle* sortie ?'],
  ['accueil', 'Mesdames, messieurs, et toi là-bas : bonne *chance*.'],
  ['accueil', 'Ce soir, tout est permis. Surtout à *moi*.'],
  ['pointe', "Ton pseudo. *Vite.* J'ai des âmes au four."],
  ['pointe', 'Signe là. Ne lis *surtout* pas les petites lignes.'],
  ['pointe', "Un *nom* ! C'est pour graver ta pierre tombale."],
  ['pointe', 'Toi, tu as une tête à perdre en *premier*.'],
  ['reflechit', 'On se connaît ? Dossier *666*, au fond du tiroir.'],
  ['reflechit', 'Je me demande qui va *trahir* ses potes en premier.'],
  ['reflechit', 'Ton *âme* contre un joker ? Je fais un prix.'],
  ['reflechit', 'Chut. Je compte tes *péchés*. Ça va être long.'],
  ['triomphe', 'Que la fête *commence* ! Et que les amitiés crèvent !'],
  ['triomphe', '*Ha ha ha !* Pardon, je repensais à ta dernière partie.'],
  ['triomphe', "*Encore !* Appuie encore, j'ai presque senti un truc."],
  ['triomphe', "Personne n'en sortira *digne*. Je vous le garantis."],
  ['hanches', 'Tu vas me *tripoter* toute la nuit ou tu joues ?'],
  ['hanches', 'Le costume ? *Sur mesure.* Cousu par un perdant.'],
  ['hanches', 'Règle un : je *gagne*. Règle deux : voir règle un.'],
  ['hanches', 'Je présente, je juge, je *ricane*. Un vrai métier.'],
];
// Après la photo
export const TRONCHES = [
  ['triomphe', 'Quelle *tronche* ! Celle-là, je la garde au chaud.'],
  ['hanches', "J'ai vu *pire*. Pas souvent, mais j'ai vu pire."],
  ['pointe', 'Parfait. Je sais enfin qui *punir* en premier.'],
  ['reflechit', "Cette tête... On ne s'est pas croisés au *tribunal* ?"],
];
// L'écran photo
export const STUDIO = {
  attente: 'Autorise la *caméra*. Promis, je ne mords pas.',
  direct: 'Remplis le *cadre*. Les yeux sur les yeux.',
  pris: 'Mal cadré ? *Glisse* et pince la photo.',
  refus: 'Caméra *refusée*. Donne-moi une photo, alors.',
  absente: 'Pas de *caméra* ici. Donne-moi une photo.',
};
export const ACCUEIL = ['accueil', "Écris ton *pseudo*... si tu l'oses."];
const crie = (nom) => `*${nom.replaceAll('*', '').replaceAll(' ', '* *')}*`;
// Après « Jouer »
export const CHOIX = (nom, photo) => ['hanches', photo ? `${crie(nom)}, tu *ouvres* la cellule ou tu t'incrustes ?` : `${crie(nom)}, sans photo tu seras un *anonyme*.`];
export const CODE = ['pointe', 'Le *code*. Quatre lettres. Même toi, tu peux.'];
export const CREATION = ['reflechit', 'Je prépare la *cellule*. Ne touche à rien.'];
export const RECHERCHE = ['reflechit', 'Je cherche ta *cellule* dans le registre...'];
export const ECHECS = {
  inconnu: ['hanches', 'Aucune cellule à ce *code*. Vérifie tes lettres.'],
  plein: ['triomphe', 'Cellule *pleine* ! Huit, c\'est déjà trop.'],
  bloque: ['pointe', 'Liaison *bloquée*. Mettez-vous sur le même Wi-Fi.'],
  reseau: ['pointe', 'Pas de *réseau*. Vérifie ta connexion et réessaie.'],
  fin: ['triomphe', "L'hôte a *fui* ! La cellule est fermée."],
  perdu: ['hanches', 'Liaison *perdue* avec la cellule. Reviens avec le code.'],
};
// Dans la cellule
export const CELLULE = {
  seul: 'Donne ce *code* à tes complices.',
  entre: (nom) => `${crie(nom)} vient de se faire *coffrer*.`,
  bienvenue: (nom) => `Bienvenue au *trou*, ${crie(nom)}.`,
  menu: 'Choisis votre *supplice*.',
  attente: (nom) => `${crie(nom)} choisit votre *supplice*.`,
  sort: (nom) => `${crie(nom)} s'est *évadé*.`,
};
