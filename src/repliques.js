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
  direct: 'Mets ta *tête* dans le cadre. Et ta pire grimace.',
  pris: '*Magnifique.* Enfin... je me comprends.',
  refus: 'Caméra *refusée*. Donne-moi une photo, alors.',
  absente: 'Pas de *caméra* ici. Donne-moi une photo.',
};
export const ACCUEIL = ['accueil', "Écris ton *pseudo*... si tu l'oses."];
export const BIENTOT = (pseudo) => ['triomphe', `*${pseudo.replaceAll(' ', '* *')}* ! Je te garde une place au *chaud*. Bientôt.`];
