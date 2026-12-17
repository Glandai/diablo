// Bouche-trou : ce que dit le diable (*entre étoiles* : crié) et les phrases à compléter (___ : le trou).
// Limite, mais jamais : d'insulte raciste, de moquerie sur l'origine ou le handicap, de sexe sans accord ou avec des mineurs, de vraie personne nommée.
// On ne connaît pas le genre des gens : tourner les phrases pour que ça marche pour tout le monde.
export const crie = (n) => `*${String(n).replaceAll('*', '').replaceAll(' ', '* *')}*`;

// Au début, chacun écrit ses cartes. Une consigne par carte, toujours un nom : c'est ce qui la fait entrer dans n'importe quelle phrase.
export const ATELIER = [
  { texte: "Écris *3 cartes*. Les autres vont les jouer. D'abord, une *personne*.", invite: 'ex : la voisine à poil' },
  { texte: "Maintenant, une *situation*. Deux ou trois mots, pas ta vie.", invite: 'ex : une gastro au mariage' },
  { texte: "La dernière : un *terme*, un truc, n'importe quoi.", invite: 'ex : un slip sale' },
];
// Les phrases où l'on essaie sa carte pendant qu'on l'écrit.
export const ESSAIS = [
  "Dans mon slip, il y a ___.",
  "Au lit, je pense toujours à ___.",
  "Ce qui a gâché le mariage ? ___.",
  "Les flics ont trouvé ___ dans mon coffre.",
  "Rien ne m'excite plus que ___.",
  "À mon enterrement, je veux ___.",
];
export const GUIDE = { vide: 'Commence par un, une, le, la...', faux: 'Mets un, une, le, la... devant', bon: 'Touche : essaie une autre phrase' };
export const PRET = "Tes cartes sont dans le *paquet*. On attend les autres.";
export const JOUER = [
  'Choisis ta *carte*. La plus sale.',
  'Bouche le *trou* avec une de tes cartes.',
  'Prends une *carte*. Sois drôle, pour une fois.',
  '*Joue* une carte. Et réfléchis pas trois heures, connard.',
  'Touche une *carte*, puis joue-la. Ta mère regarde pas.',
  'Fous une *carte* dans le trou. Pas la langue.',
  'Vas-y, la pire *carte* que t\'as. On te juge déjà.',
];
export const ATTEND = "C'est *noté*. On attend les autres.";
export const TRAINE = (n) => `On attend ${n}. Ça cherche un *cerveau*, ça trouve pas.`;
export const RETARD = "T'arrives en *retard*. Tu joues à la prochaine manche.";
export const REVELER = 'On lit à voix *haute*. Et on assume *rien*.';
export const VOTER = 'Touche la plus *drôle*. Pas la tienne, gros malin.';
export const EGALITE = (n) => `*Égalité* ! On revote entre ces *${n}* cartes.`;
export const GAGNE = [
  (n) => `${n} marque un *point*. Et perd un *employeur*.`,
  (n) => `*Point* pour ${n}. Faudra consulter, par contre.`,
  (n) => `${n} gagne la manche. La *dignité*, elle, a quitté la pièce.`,
  (n) => `*Point* pour ${n}. Le psy vient de s'acheter un *bateau*.`,
  (n) => `${n} marque ! Même moi j'ai eu *honte*, et je vis en enfer.`,
  (n) => `Un *point* pour ${n}. Une place *réservée* chez moi, aussi.`,
];
export const PARTAGE = (n) => `Toujours *égalité*. ${n} marquent *tous* un point. L'école des fans.`;
export const PERSONNE = "*Zéro* voix. C'était nul à ce point. Bravo.";
export const PROLONGATION = (n) => `${n} sont à *égalité* en tête. On continue jusqu'à ce qu'un seul *dépasse*.`;
export const FIN = [
  (n) => `${n} gagne la *partie* ! Le pire cerveau de la pièce, officiellement.`,
  (n) => `*Victoire* de ${n} ! Ne lui confiez *jamais* un micro.`,
  (n) => `${n} gagne la *partie* ! Personne veut plus rentrer dans la même voiture.`,
];

// Courtes et ouvertes, comme dans les jeux de cartes d'apéro : la phrase pose un terrain glissant, c'est la réponse qui fait la vanne. Pas de détail ni de deuxième blague autour du trou.
// Le trou reçoit toujours un nom avec son petit mot devant (cartes.js) : « à le » et « que une » sont corrigés par `assembler` (regles.js).
export const PHRASES = [
  "Quand je suis en manque, je ferais n'importe quoi pour ___.",
  "Mon dealer m'a fait une promo sur ___.",
  "La douane a trouvé ___ dans ma valise.",
  "Le dealer du quartier vend maintenant ___.",
  "Le vrai problème, c'est pas la drogue, c'est ___.",
  "Mes derniers mots avant de crever : ___.",
  "La recette secrète du kebab du coin : ___.",
  "Après l'explosion, il ne restait plus que ___.",
  "Un matin, je me réveille à côté de ___.",
  "Personne ne me croit, mais j'ai vu ___ dans le RER.",
  "Le maire a interdit ___ à la piscine municipale.",
  "Ce matin, à la boulangerie, il y avait ___.",
  "Je me suis fait virer pour avoir ramené ___ au boulot.",
  "Le Guinness des records a validé ___.",
  "Dans ma boîte aux lettres, ce matin : ___.",
  "La police a retrouvé ___ dans un caddie.",
  "Le zoo a dû fermer à cause de ___.",
  "Pour mes trente ans, j'ai loué ___.",
  "Ce qui a vraiment arrêté la guerre : ___.",
  "Le nouveau sport olympique : ___.",
  "La nouvelle vidéo d'excuses commence par ___.",
  "Ce qui fait le buzz sur TikTok cette semaine : ___.",
  "Le prochain invité du plateau télé : ___.",
  "Mon prochain partenariat rémunéré : ___.",
  "Le thread du jour sur Twitter : ___.",
  "Tonton commence une blague raciste. La chute : ___.",
  "Ce qui a gâché la vanne homophobe de tonton : ___.",
  "Tonton dit qu'on peut plus rien dire à cause de ___.",
  "Un raciste entre dans un bar. Il tombe sur ___.",
  "La seule blague homophobe qui a fait rire : ___.",
  "Les flics ont débarqué à cause de ___.",
  "Le char le plus applaudi de la Gay Pride : ___.",
  "Le prochain président de la République ? ___.",
  "Ma famille ne me parle plus à cause de ___.",
  "En prison, tout le monde respecte ___.",
  "Dieu regrette surtout d'avoir créé ___.",
  "Au lit, je pense toujours à ___.",
  "Rien ne m'excite plus que ___.",
  "Le sexe, c'est bien. Mais ___, c'est mieux.",
  "Avant de mourir, j'aimerais essayer ___.",
  "À mon enterrement, je veux ___.",
  "Je suis pas du genre à juger, mais ___.",
  "Bébé, c'est pas ce que tu crois, c'est ___.",
  "Pourquoi j'ai mal au cul ? ___.",
  "Ce soir, sur Pornhub : ___.",
  "Ma catégorie préférée sur Pornhub : ___.",
  "Pardonnez-moi mon père, j'ai péché avec ___.",
  "Au septième jour, Dieu créa ___.",
  "Au paradis, y a pas ___. En enfer, si.",
  "Le diable m'a proposé ___ contre mon âme. J'ai dit oui.",
  "Le secret d'un bon cunni ? ___.",
  "Une bonne pipe, c'est avant tout ___.",
  "Pour pimenter notre couple, on a essayé ___.",
  "Mon plus grand fantasme : ___.",
  "Pendant l'amour, évitez de crier « ___ ».",
  "Ça rentre pas. C'est quoi ? ___.",
  "Plan à trois : toi, moi et ___.",
  "Les flics ont trouvé ___ dans mon coffre.",
  "On n'a pas pu sauver votre père. Par contre, on a ___.",
  "On devrait remplacer les vieux par ___.",
  "À la maison de retraite, l'activité du jeudi, c'est ___.",
  "Avec l'héritage, je vais m'offrir ___.",
  "Papa, maman, j'ai quelque chose à vous dire : ___.",
  "Neuf mois avant ma naissance, y a eu ___.",
  "Premier rencard : évitez ___.",
  "Ma drogue à moi, c'est ___.",
  "Aux Alcooliques anonymes, on m'a offert ___.",
  "Quand personne regarde, je renifle ___.",
  "Mon patron m'a vu avec ___.",
  "Ma plus grande qualité en entretien : ___.",
  "Si la France va mal, c'est à cause de ___.",
  "Minute de silence pour ___.",
  "La fin du monde commencera par ___.",
  "La prochaine pandémie ? C'est ___ qui va la lancer.",
  "Nouveau chez Ikea : ___, à monter soi-même.",
  "Au menu du jour : ___ et sa petite sauce.",
  "Interdit dans la piscine : ___.",
  "Le titre de mon autobiographie : « ___ ».",
  "Je veux qu'on me tatoue ___ sur le cul.",
  "Au club échangiste, j'ai échangé ma moitié contre ___.",
  "Attachez-moi, bandez-moi les yeux et apportez ___.",
  "J'ai payé 200 euros pour ___.",
  "À l'autopsie, on a retrouvé ___.",
  "Les pompiers ont mis trois heures à me sortir ___ du cul.",
  "Qu'est-ce qui fait bander le Père Noël ? ___.",
  "Quand on est moche, il reste ___.",
  "On ne dit plus « gros con », on dit « ___ ».",
  "La méchanceté, c'est gratuit. ___, c'est 50 balles.",
  "Le vrai problème avec les riches, c'est ___.",
  "La première fois, ça fait mal. Surtout avec ___.",
  "Tout le monde a déjà pensé à ___ sous la douche.",
];
