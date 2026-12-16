// Ce que raconte le diable pendant la soirée. *Entre étoiles* : crié.
// N est le pseudo de quelqu'un, on ne connaît pas son genre : toujours « s'est fait », « a fini », « on a retrouvé N ».
// Les agressions : du tabassage et des accidents cons. JAMAIS rien de sexuel, jamais de drogue dans un verre à l'insu de quelqu'un.
export const crie = (n) => `*${n.replaceAll('*', '').replaceAll(' ', '* *')}*`;

export const INTRO = [
  (n) => ['accueil', `Bienvenue au *Macumba*. ${n} connards, une seule sortie, et des videurs payés au noir.`],
  () => ['reflechit', "Dans le tas, y a des *Agresseurs*. Des tarés qui tabassent pour le plaisir. Et ils ont payé l'entrée."],
  () => ['pointe', "La nuit ils *cognent*. Le jour vous virez quelqu'un. Souvent le mauvais, vu vos gueules."],
];
export const CARTE = 'Touche ta *carte*. Et planque ton écran, connard.';
export const NUIT = [
  'Coupure de *courant*. On voit plus rien. Vos gueules, et regardez vos écrans.',
  'Les lumières *crament*. Quelqu\'un a déjà la main sur une chaise. Regardez vos écrans.',
  'Le DJ lance un *slow*. Tout le monde veut mourir. Regardez vos écrans.',
  'Fumigène *périmé*. Ça pue la mort et on y voit que dalle. Regardez vos écrans.',
  'Dernier métro *raté*. Vous êtes coincés ici. Regardez vos écrans, bande de merdes.',
];
export const ATTEND = ["C'est noté. Ferme ta *gueule* et attends.", 'Voilà. Maintenant fais semblant de *réfléchir*.', 'Bien. Regarde tes pieds et *souris* à personne.', "T'as fini ? *Bois*. Les autres sont lents."];

export const TABASSAGE = [
  (n) => `${n} s'est pris un *tabouret* dans la gueule. Puis les onze autres.`,
  (n) => `On a retrouvé ${n} dans les chiottes, la tête dans la *cuvette*. Personne avait tiré la chasse.`,
  (n) => `${n} a descendu l'escalier. Avec les *dents*. Les quarante marches.`,
  (n) => `${n} s'est fait casser les deux genoux à coups de *seau à champagne*. Même pas une bonne bouteille.`,
  (n) => `On a encastré ${n} dans le *flipper*. Meilleur score de la soirée.`,
  (n) => `${n} a pris la boule à *facettes* sur le crâne. Ça brillait. C'était presque beau.`,
  (n) => `${n} a voulu sortir fumer. On a retrouvé ses *dents* dans le cendrier.`,
  (n) => `On a fini ${n} à coups d'*extincteur*. Y avait pas le feu. C'était juste pour le geste.`,
  (n) => `${n} a traversé la vitre du *fumoir*. Dans un sens. Puis dans l'autre.`,
  (n) => `On a retrouvé ${n} dans la benne, plié en *quatre*, entre deux pizzas. Les rats ont rien voulu.`,
  (n) => `${n} s'est fait *piétiner* sur la Macarena. Tout le monde a fini la choré.`,
  (n) => `On a claqué la porte des *vestiaires* sur la tronche de ${n}. Dix-sept fois. Elle ferme mal.`,
  (n) => `${n} s'est fait fracasser derrière l'enceinte. Personne a entendu, le son était à *chier*.`,
  (n) => `On a mangé ${n} à coups de *poing américain* au kebab d'en face. Sauce blanche partout.`.replace('mangé', 'défoncé'),
  (n) => `${n} a pris un *karaoké* en pleine face. La machine. Quatre-vingts kilos.`,
  (n) => `On a jeté ${n} du *balcon*. Le groupe de l'enterrement de vie de garçon a amorti. Pas assez.`,
];
export const POISON = [
  (n) => `${n} a commandé un mojito. Le Barman a mis du *débouche-chiotte*. Avec une paille, la classe.`,
  (n) => `Le Barman a servi à ${n} son cocktail *maison*. Javel, piment, batterie de voiture.`,
  (n) => `${n} a bu cul sec et a fondu sur le *comptoir*. Faudra poncer.`,
  (n) => `Le verre de ${n} a *troué* la table, le sol et le parking. ${n} aussi.`,
];
export const CHAGRIN = [
  (n) => `${n} l'a vu et s'est mis à *chialer*, a glissé dans sa morve et s'est pété la nuque.`,
  (n) => `${n} pouvait pas vivre sans. Ça a sauté dans la *friteuse* du food truck.`,
  (n) => `De chagrin, ${n} a bu le fond de *tous* les verres. Même celui avec les mégots.`,
];
export const VIDEUR = [
  (n, v) => `${v} tombe, mais chope ${n} par le col et l'emporte dans la *vitrine*.`,
  (n, v) => `Dernier souffle de ${v} : une *droite*. ${n} a fait trois tours et s'est éteint comme une merde.`.replace("s'est éteint", 'a crevé'),
  (n, v) => `${v} avait encore un coup de *boule* en stock. C'était pour ${n}.`,
];
export const FUITE = [
  (n) => `${n} s'est *barré* par la fenêtre des chiottes. Sans payer. On considère que ça a crevé.`,
  (n) => `${n} a *disparu*. Plus de réseau, plus de courage, plus rien.`,
];
export const VIREE = [
  (n) => `${n} se fait jeter à coups de *pompe* dans le cul. Le trottoir a mal pour sa gueule.`,
  (n) => `On balance ${n} dehors par la *chatière*. Y a pas de chatière. Maintenant, si.`,
  (n) => `${n} ramasse ses dents et sa *doudoune*. Dans cet ordre. Dehors.`,
  (n) => `On vire ${n} la tête la première dans une *poubelle*. Tri sélectif : tout-venant.`,
  (n) => `${n} gueule « vous faites une *erreur* ». Comme tous les cons qu'on vire.`,
  (n) => `On traîne ${n} par les *oreilles* jusqu'au parking. Une est restée à l'intérieur.`,
  (n) => `${n} décolle, plane, et embrasse un *abribus*. Très beau vol.`,
  (n) => `On a tatoué « *connard* » sur le front de ${n} avant la sortie. C'est offert.`,
];
export const CALME = [
  'Personne est mort. *Personne.* Même pour crever vous êtes nuls.',
  'Nuit *tranquille*. Pas un mort. Je me fais chier, là.',
  'Tout le monde respire encore. Quelle *déception*.',
  'Zéro mort. Les Agresseurs ont frappé dans le *vide*, ces grosses merdes.',
];
export const JUSTE = ["C'était *LE_ROLE*. Bien joué, pour une fois.", "*LE_ROLE* ! Comme quoi, même cons, vous pouvez viser.", "Et c'était *LE_ROLE*. Profitez, ça durera pas."];
export const RATE = ["C'était *LE_ROLE*. Bravo, bande de cons.", "*LE_ROLE*. Vous êtes vraiment des merdes.", "Et c'était *LE_ROLE*. Applaudissez-vous. Abrutis."];
export const PERSONNE = ['Égalité. Personne sort. Vous êtes même pas foutus de *haïr* ensemble.', 'Aucun accord. Les Agresseurs se pissent dessus de *rire*.'];
export const MUETS = 'Personne a *voté*. Bande de lâches. Je vous crache dessus.';
export const VIP = (n) => `${crie(n)} passe en *VIP*. Son vote compte double. Et sa gueule reste la même.`;
export const HERITIER = (n) => `Le bracelet *VIP* va à ${crie(n)}. Il est encore plein de sang. Essuie.`;
export const SADO = (n) => `Et ${crie(n)} a *adoré* ! C'était le Sadomaso. Il voulait que ça. Il a déjà gagné, le taré.`.replace('Il voulait que ça. Il a déjà gagné, le taré', 'Premier à se faire défoncer, première victoire. Quel taré');
export const DEBAT = ["Allez, *accusez-vous*. Criez. Mentez. C'est beau.", 'Qui a du sang sur les *pompes* ? Regardez bien les gueules de faux-cul.', "Y en a un qui *transpire*. C'est lui. Ou alors il a chaud.", 'Parlez. Celui qui se *tait* est coupable. Celui qui parle aussi.'];
export const VOTE = "Qui on *vire* ? Touche sa sale gueule.";
export const ELECTION = 'Qui passe en *VIP* ? Son vote comptera double, choisissez pas une merde.';
export const FINS = {
  agresseurs: 'Les *Agresseurs* ont gagné. Y a plus une dent dans la boîte. Vous étiez nuls. NULS.',
  fetards: 'Plus un *Agresseur* debout. Les Fêtards gagnent. La chance des cons, ça existe.',
  couple: 'Il reste que les deux *accros*. Tout le monde a crevé pour leur histoire de merde. Ils gagnent.',
  personne: 'Tout le monde est *mort*. Voilà. Je vais passer la serpillière, bande de porcs.',
};
// Les sondages : pendant que les rôles jouent, les autres répondent à ça. Tout le monde touche son écran, personne ne se trahit.
export const SONDAGES = [
  ["Qui *pue* le plus, ce soir ?", (n) => `La boîte a voté. ${n} *pue*. C'est officiel.`],
  ['Qui va *vomir* en premier ?', (n) => `${n} va *gerber* avant la fin. Vous êtes tous d'accord.`],
  ["Qui se touche en *pleurant* ?", (n) => `D'après vous, ${n} se branle en *chialant*. Ça me surprend même pas.`],
  ["Qui a le pire *coup de bite*, ou de reins ?", (n) => `Pire coup de la soirée : ${n}. *Élu* par ses propres potes.`],
  ['Qui relance son *ex* à trois heures du mat ?', (n) => `${n} relance son *ex* à trois heures. « Tu dors ? » Pathétique.`],
  ["Qui paye *jamais* sa tournée ?", (n) => `${n} est un *rat*. Voté à la majorité. Paye ta tournée.`],
  ['Qui a le plus gros *melon* ?', (n) => `Plus grosse tête de la boîte : ${n}. Et y a *rien* dedans.`],
  ['Qui finirait au lit avec un *kebab* ?', (n) => `${n} va dormir avec un *kebab*. Le kebab est pas d'accord.`],
  ['Qui simule le *mieux* ?', (n) => `Au pieu, ${n} *simule*. Et l'Oscar est mérité.`],
  ["Qui a l'historique le plus *dégueulasse* ?", (n) => `L'historique de ${n}... Même *moi*, j'ai fermé l'onglet.`],
  ['Qui danse comme une *merde* ?', (n) => `${n} danse comme un *épileptique* dans un escalier.`.replace('épileptique', 'frigo')],
  ['Qui survivrait *deux minutes* en prison ?', (n) => `${n} en *prison* ? Deux minutes. En comptant la fouille.`],
  ["Qui a la *gueule* la plus facile à baffer ?", (n) => `Meilleure tête à *claques* : ${n}. Servez-vous.`],
  ['Qui ment sur sa *taille* ? Pas celle des jambes.', (n) => `${n} ment sur sa *taille*. Et pas d'un petit peu.`],
  ["Qui chiale quand c'est *fini* ?", (n) => `Après le cul, ${n} *chiale*. Et demande un câlin.`],
  ['Qui vendrait ses potes pour un *tacos* ?', (n) => `${n} vous vendrait tous pour un *tacos*. Même pas XL.`],
];
export const RIEN = ["T'as *rien* reçu. T'intéresses personne. Fais semblant de lire.", 'Aucun *message*. Comme tous les soirs, en fait.', 'Rien pour *toi*. Prends un air important.'];
