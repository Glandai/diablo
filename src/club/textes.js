// Ce que raconte le diable pendant la partie. *Entre étoiles* : crié. Court : une image montre le reste.
// N est le pseudo de quelqu'un, on ne connaît pas son genre : toujours « s'est fait », « a fini », « on a retrouvé N ».
// Les agressions : du tabassage et des accidents cons. JAMAIS rien de sexuel, jamais de drogue dans un verre à l'insu de quelqu'un.
export const crie = (n) => `*${n.replaceAll('*', '').replaceAll(' ', '* *')}*`;

export const INTRO = [
  () => ['accueil', 'Tous les soirs, vous allez au *club*. Parce que vous avez pas de vie.'],
  () => ['reflechit', "Chaque nuit, les *Agresseurs* en défoncent un. Le matin, vous *votez* pour virer un connard."],
];
export const YEUX = 'La nuit, tout le monde vote. Yeux *ouverts* : ça compte. Yeux *fermés* : tu fais semblant.';
export const CARTE = 'Touche ta *carte*. Et planque ton écran, connard.';
export const VUE = ['Retiens bien ça. Et ferme ta *gueule*.', 'Voilà. Maintenant, *mens*.', 'Fais pas cette *tête*. On voit tout sur ta gueule.'];
export const SOIR = [
  'Vous voilà au *club*. Dans une heure, ça saigne.',
  'Vous y *retournez*. Vous apprenez vraiment rien.',
  'Encore le *club*. Encore des morts. Encore vous.',
  "Le sang est même pas sec et vous *dansez* déjà.",
  'Il reste de la place au *vestiaire*. Bizarre.',
];
// Annonce publique du tour de chaque rôle
export const TOUR = {
  larpeur: 'Le *Larpeur* fouille le vestiaire.',
  organisateur: "L'*Organisateur* forme un couple de merde.",
  dj: 'Le *DJ* mate la salle.',
  secu: "L'Agent de *sécu* allume ses caméras.",
  agresseur: 'Les *Agresseurs* cherchent une gueule à casser.',
  sam: "*Sam* a rien bu. Sam peut tout voir.",
  barman: 'Le *Barman* prépare ses verres.',
};
export const ATTEND = ["C'est noté. Ferme ta *gueule* et attends.", 'Voilà. Garde la même *tête* de con.', 'Bien. Regarde *personne*.', "T'as fini ? *Bois*. Les autres sont lents."];

// [animation, récit]. Les animations sont dans theatre.js.
export const TABASSAGE = [
  ['tabouret', (n) => `${n} s'est pris un *tabouret* dans la gueule.`],
  ['extincteur', (n) => `On a fini ${n} à coups d'*extincteur*. Y avait pas le feu.`],
  ['seau', (n) => `${n} a mangé un *seau à champagne*. Vide, en plus.`],
  ['poing', (n) => `${n} s'est fait *défoncer* la gueule. Trois droites. Bonne nuit.`],
  ['facettes', (n) => `La *boule à facettes* est tombée sur ${n}. Toute seule. Bien sûr.`],
  ['enceinte', (n) => `${n} s'est pris l'*enceinte*. Le son était vraiment à chier.`],
  ['balcon', (n) => `On a balancé ${n} du *balcon*. Très beau vol.`],
  ['escalier', (n) => `${n} a descendu l'escalier. Avec les *dents*.`],
  ['benne', (n) => `On a retrouvé ${n} dans la *benne*. Les rats en ont pas voulu.`],
  ['chiottes', (n) => `On a retrouvé ${n} la tête dans les *chiottes*.`],
  ['bouteille', (n) => `${n} a pris une *bouteille* sur le crâne. Cuvée spéciale.`],
];
export const POISON = [
  ['poison', (n) => `Le Barman a servi un *débouche-chiotte* à ${n}. Cul sec.`],
  ['poison', (n) => `${n} a bu le cocktail *maison*. Javel, piment, batterie.`],
];
export const CHAGRIN = [['chagrin', (n) => `${n} pouvait pas vivre sans. Ça *chiale*, et ça crève.`]];
export const VIDEUR = [['videur', (n, v) => `${v} tombe, et met un dernier coup de *boule* à ${n}.`]];
export const FUITE = [['fuite', (n) => `${n} s'est *barré* sans payer. On dira que ça a crevé.`]];
export const VIREE = [
  ['vire', (n) => `${n} dégage à coups de *pompe* dans le cul.`],
  ['vire', (n) => `Dehors, ${n}. Le *trottoir* a mal pour ta gueule.`],
  ['vire', (n) => `${n} ramasse ses dents et sa *doudoune*. Dehors.`],
  ['vire', (n) => `${n} gueule « vous faites une *erreur* ». Comme tous les cons.`],
];
export const CALME = ['Personne est mort. Même pour crever vous êtes *nuls*.', 'Zéro mort. Quelle *déception*.', 'Tout le monde respire. Je me fais *chier*.'];
export const PERSONNE = ['Égalité. Personne sort. Même pas foutus de *haïr* ensemble.', "Pas d'accord. Les Agresseurs se *pissent* dessus."];
export const MUETS = 'Personne a *voté*. Bande de lâches.';
export const VIP = (n) => `${crie(n)} devient *VIP*. C'est le président. Son vote compte double.`;
export const HERITIER = (n) => `Le bracelet *VIP* va à ${crie(n)}. Essuie le sang.`;
export const SADO = (n) => `${crie(n)} a *adoré* ! C'était le Sadomaso. Première victoire de la soirée.`;
export const DEBAT = ["Qui a fait ça ? *Accusez-vous*.", 'Qui a du sang sur les *pompes* ? Parlez.', "Y en a un qui *transpire*. Trouvez-le.", 'Celui qui se *tait* est coupable. Celui qui parle aussi.'];
export const VOTE = 'Qui on *vire* ? Touche sa sale gueule.';
export const ELECTION = 'Qui devient *VIP* ? Le président vote double. Choisissez pas une merde.';
export const FINS = {
  agresseurs: 'Les *Agresseurs* ont gagné. Plus une dent dans le club. Vous étiez nuls.',
  fetards: 'Plus un *Agresseur* debout. Les Fêtards gagnent. La chance des cons.',
  couple: 'Il reste que les deux *amoureux*. Tout ça pour leur histoire de merde.',
  personne: 'Tout le monde est *mort*. Je vais chercher la serpillière.',
};

/* ---------- Les faux votes ---------- */
// Mêmes écrans que les vrais : des têtes à toucher, ou deux ou trois boutons.
export const SONDAGES = [
  ['Qui *pue* le plus, ce soir ?', (n) => `Vous avez voté. ${n} *pue*. C'est officiel.`],
  ['Qui va *vomir* en premier ?', (n) => `${n} va *gerber* en premier. Vous êtes tous d'accord.`],
  ['Qui se touche en *pleurant* ?', (n) => `D'après vous, ${n} se branle en *chialant*.`],
  ['Qui est le pire *coup* du groupe ?', (n) => `Pire coup de la soirée : ${n}. *Élu* par ses potes.`],
  ['Qui relance son *ex* à trois heures ?', (n) => `${n} relance son *ex* à trois heures. « Tu dors ? »`],
  ['Qui paye *jamais* sa tournée ?', (n) => `${n} est un *rat*. Paye ta tournée.`],
  ['Qui finirait au lit avec un *kebab* ?', (n) => `${n} va dormir avec un *kebab*. Le kebab est pas d'accord.`],
  ['Qui simule le *mieux* ?', (n) => `Au pieu, ${n} *simule*. Oscar mérité.`],
  ["Qui a l'historique le plus *dégueulasse* ?", (n) => `L'historique de ${n}... Même *moi*, j'ai fermé l'onglet.`],
  ['Qui danse comme une *merde* ?', (n) => `${n} danse comme un *frigo* dans un escalier.`],
  ['Qui a la *gueule* la plus facile à baffer ?', (n) => `Meilleure tête à *claques* : ${n}. Servez-vous.`],
  ["Qui chiale quand c'est *fini* ?", (n) => `Après le cul, ${n} *chiale*. Et demande un câlin.`],
  ['Qui vendrait ses potes pour un *tacos* ?', (n) => `${n} vous vendrait tous pour un *tacos*.`],
];
export const COUPLES = ['Quels *deux* finissent ensemble ce soir ?', 'Quels *deux* vont se foutre sur la gueule ?', 'Quels *deux* se détestent en secret ?'];
export const DEUX = [["T'es aux *chiottes*. Plus de papier. Tu fais quoi ?", 'LA CHAUSSETTE', 'LES DOIGTS'], ["Ton ex est *là*. Tu fais quoi ?", 'PLEURER', 'VOMIR'], ['On te propose un *karaoké*. Alors ?', 'CHANTER', 'MOURIR'], ['Ta braguette est *ouverte*. Et donc ?', 'FERMER', 'ASSUMER']];
export const TROIS = [["T'es au *bar*. Tu fais quoi ?", 'COMMANDER', 'PAYER UN VERRE', 'RIEN FAIRE'], ['Le barman te *regarde*. Tu fais quoi ?', 'BOIRE', 'PAYER UN VERRE', 'RIEN FAIRE']];
export const PAYER = 'À qui tu payes un *verre*, pigeon ?';
export const RIEN = ["T'as *personne*. Comme d'habitude. Fais semblant de lire.", 'Aucun *message*. Comme tous les soirs.', "*Rien* pour toi. Prends un air important."];
