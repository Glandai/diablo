// Tout ce que dit le diable. Chaque réplique : [position, texte]. *Entre étoiles* : crié, en gros et en rouge.
// Avec une chute : [position, amorce, position de la chute, chute]. La chute attend qu'on touche le diable ou la bulle.
//
// PAGE D'ACCUEIL (jusqu'à « Après Jouer ») : il parle, il n'écrit pas. Deux phrases courtes maximum, pas de jeu de mots,
// pas de comparaison recherchée, il insulte en face.
// CELLULE ET MINI-JEUX : l'esprit South Park. Une situation bête, prise très au sérieux, et il se moque aussi de lui-même.
// LES VANNES : l'amorce est une blague raciste (sexiste, homophobe…) que tout le monde connaît déjà ; la chute la casse net.
// Elle défonce soit le joueur qui l'avait finie dans sa tête, soit les gens de la blague, mais parce qu'ils sont cons, bourrés ou nuls,
// comme n'importe qui. Jamais pour leur origine, ni avec un cliché qui colle à leur origine. Et pas d'insultes racistes : le mot le plus sale est toujours pour le joueur.
export const VANNES = [
  ['reflechit', "Qu'est-ce qui est *noir* et qui vole ?", 'pointe', 'Un *corbeau*. Va te faire enculer, sale facho.'],
  ['accueil', 'Un *Noir* et un *Arabe* en bagnole. Qui conduit ?', 'triomphe', "Le *Noir*. Il vient de rouler sur ta mère. Deux fois."],
  ['reflechit', 'Un *Noir* court dans la rue. Il a volé quoi ?', 'triomphe', '*Rien.* Il se *chie* dessus. Ça coule dans ses pompes.'],
  ['hanches', 'Un *Arabe* sonne chez toi à minuit. Il veut quoi ?', 'triomphe', "Ta *mère*. Elle l'attend à poil. Pousse-toi."],
  ['accueil', "Un *barbu* avec un gros sac à l'aéroport...", 'triomphe', 'Douze *godes*. Toute la douane est pliée en deux.'],
  ['reflechit', 'Un *Juif* trouve cent balles par terre. Il fait quoi ?', 'pointe', 'Il te les *file*. Pour que tu fermes ta gueule de facho.'],
  ['accueil', 'Un *Chinois* et un chien entrent dans un resto...', 'pointe', "Le chien a *chié* sur ta chaise. Et t'as rien senti."],
  ['hanches', 'Un *Rom* monte dans ton métro. Tu fais quoi ?', 'triomphe', "Tu serres ton *sac*, facho. Il est contrôleur. Et t'as pas de ticket."],
  ['reflechit', 'Un *Portugais* sur un chantier. Il fait quoi ?', 'triomphe', "Il *chie* dans la bétonnière. C'est le proprio, il t'emmerde."],
  ['accueil', 'Comment on appelle un *Noir* en Rolex ?', 'pointe', '*Patron.* Et toi tu lui lèches le cul pour dix balles.'],
  ['reflechit', 'Pourquoi les *femmes* savent pas conduire ?', 'pointe', 'Elles savent. Elles *visent* les connards comme toi.'],
  ['hanches', 'Deux *mecs* à poil dans un lit. Ils font quoi ?', 'triomphe', 'Ils *baisent*. Mieux que toi. Et ta meuf filme.'],
  ['reflechit', 'Une *trans* va aux toilettes. Elle fait quoi ?', 'pointe', 'Elle *chie*. Et elle tire la chasse, elle, gros porc.'],
  ['accueil', "Une *blonde*, c'est con comment ?", 'triomphe', "Assez pour t'avoir *sucé*. Elle en vomit encore."],
  ['hanches', 'Un *nain* ramène une meuf chez lui...', 'triomphe', 'Elle a *hurlé* trois heures. La tienne, elle regarde le plafond.'],
  ['accueil', "Un mec en *fauteuil* arrive en boîte. Il se passe quoi ?", 'triomphe', 'Il *gerbe* sur ta meuf. Et elle rentre quand même avec lui.'],
  ['reflechit', 'Un *Polonais* à six heures du mat dans un bar...', 'hanches', "C'est le *patron*. Il te ramasse. Tu baignes dans ta pisse."],
  ['hanches', 'Un *Corse* avec une cagoule. Il fait quoi ?', 'triomphe', "Du *ski*. Il s'est pété les deux jambes et il s'est chié dessus."],
  ['accueil', 'Un *gros* monte dans un ascenseur...', 'triomphe', 'Il lâche une *caisse*. Trois morts.'],
  ['accueil', 'Un *Blanc*, un *Noir* et un *Arabe* dans un train. Ils font quoi ?', 'triomphe', "Langogne-Paris. Y en a un qui a *chié* dans l'allée. Ils se balancent tous."],
  ['reflechit', 'Un *Juif*, un *Arabe* et un *Noir* entrent dans un bar...', 'triomphe', "Ils *gerbent* tous les trois sur le barman. La paix dans le monde."],
  ['hanches', 'Un *Algérien* et un *Marocain* se battent. Qui gagne ?', 'triomphe', '*Personne.* Ils se roulent des pelles dans une fontaine, torchés.'],
  ['accueil', 'Un *imam* et un *rabbin* jouent au foot...', 'triomphe', 'Tacle dans les *couilles*. Dieu a éteint la télé.'],
  ['reflechit', 'Deux *lesbiennes* au lit. Il se passe quoi ?', 'pointe', "Elles *baisent*. Et personne pense à toi, gros puceau."],
  ['accueil', 'Un *Japonais* monte sur scène au karaoké...', 'triomphe', "Il chante comme un *chien* qu'on castre. Y a eu des blessés."],
  ['hanches', 'Tu veux une bonne vanne *raciste* ?', 'triomphe', "T'as dit *oui*. Devant tout le monde. Sale petite merde."],
  ['reflechit', "C'est l'histoire d'un gros *raciste*...", 'pointe', "C'est *toi*. Elle finit la gueule dans les chiottes."],
];
// Le cul. Entre adultes consentants.
export const CUL = [
  ['accueil', 'Hier soir, ta *mère* et moi...', 'triomphe', "Non. Je raconte pas. Appelle-moi *papa*."],
  ['reflechit', 'La différence entre ton *cul* et un parking ?', 'triomphe', "Le parking, des fois, c'est *fermé*."],
  ['hanches', "T'as un *poil* entre les dents...", 'pointe', "C'est pas le tien. Il est *gris*. Et il frise."],
  ['reflechit', 'On a passé tes draps à la *lumière noire*...', 'triomphe', "On a dû mettre des *lunettes*, gros dégueulasse."],
  ['accueil', "Qui ici a l'entrejambe qui *pue* ?", 'triomphe', "T'as *serré* les cuisses. Merci, on savait."],
  ['reflechit', 'Tu sais ce qui est *dur* chez toi ?', 'triomphe', "La *vie*. Parce que ta bite, non."],
  ['accueil', 'Le cul avec toi, ça dure *combien* ?', 'triomphe', "*Huit secondes.* Avec l'excuse."],
  ['hanches', "Ton ex m'a parlé de ta *bite*...", 'triomphe', "Elle croyait que c'était le *doigt*."],
  ['reflechit', "C'est quoi ton *meilleur* coup ?", 'pointe', "Ta *main droite*. Et même elle, elle simule."],
  ['accueil', "T'as déjà fait jouir *quelqu'un* ?", 'triomphe', "Le *livreur*, en fermant la porte."],
  ['reflechit', "Quelqu'un ici a déjà vu ton *cul*...", 'hanches', "Il est en *thérapie*, depuis."],
  ['accueil', 'Tu suces ou tu *avales* ?', 'triomphe', "Oh, t'as *réfléchi* ! Grosse salope."],
  ['hanches', "J'ai regardé ton *porno* d'hier soir.", 'pointe', "*Quatre minutes* à choisir. Vingt secondes à finir."],
  ['reflechit', 'La *sodomie*, tu connais ?', 'triomphe', "C'est comme cette *soirée*. Tu vas prendre cher."],
  ['accueil', 'Ta dernière *pipe*, c\'était quand ?', 'pointe', "Donnée ou *reçue* ? Non parce que donnée, c'était hier."],
  ['hanches', 'Pourquoi tu baises dans le *noir* ?', 'triomphe', "Pour que l'autre puisse *penser* à quelqu'un."],
  ['reflechit', 'Un *plan à trois*, ça te dit ?', 'triomphe', "T'arrives déjà pas à en décevoir *une*."],
  ['accueil', 'Ton *sextoy* a laissé un mot.', 'triomphe', 'Il *démissionne*.'],
  ['hanches', "T'as une haleine de *cul*.", 'pointe', 'Et on sait tous *lequel* t\'as léché.'],
  ['reflechit', "Tes *couilles* et ton cerveau, point commun ?", 'hanches', "*Vides.* Enfin non, tes couilles sont pleines."],
  ['accueil', 'Ton *crush* pense à toi quand il se touche.', 'triomphe', 'Ça l\'aide à *débander*.'],
  ['hanches', 'Tu *gémis* comment, toi ?', 'pointe', "Comme un *phoque* qui se coince la bite. Tes voisins m'ont dit."],
  ['reflechit', "Y a un truc *énorme* dans ton slip.", 'triomphe', 'La *trace* de merde.'],
  ['accueil', 'Le *point G*, tu sais où il est ?', 'pointe', 'Non. Et *tout le monde* ici est au courant.'],
  ['hanches', "Quelqu'un ici veut te *baiser*.", 'triomphe', 'Non je *déconne*. Regarde-toi.'],
  ['accueil', 'Un mec ramène *deux meufs* chez lui...', 'triomphe', 'Elles ont baisé *ensemble*. Lui, il a fait les pâtes.'],
  ['reflechit', 'Un couple *baise* dans les chiottes du bar...', 'triomphe', 'Il a *glissé*. Les pompiers l\'ont trouvé la bite à l\'air.'],
  ['hanches', 'Ta voisine a *gémi* toute la nuit...', 'pointe', "Elle s'est *bloqué* le dos en baisant. Le mec s'est barré."],
  ['reflechit', "T'es plutôt *dessus* ou dessous ?", 'triomphe', "T'es plutôt *tout seul*, avec un mouchoir."],
  ['accueil', "T'as le *cul* de quelqu'un de célèbre.", 'pointe', 'Le *tunnel* sous la Manche.'],
];
export const REPLIQUES = [
  ['pointe', 'Retire ta *main* de ton slip et joue.'],
  ['pointe', "Tu *baises* comme tu joues. Mal et tout seul."],
  ['accueil', 'Lèche-moi les *couilles* et bois ton verre.'],
  ['accueil', "Ce soir quelqu'un va *sucer*. Et vu ta gueule, c'est toi."],
  ['reflechit', "J'ai vu tes *nudes*. J'ai préféré l'enfer."],
  ['triomphe', "T'as une tête à *jouir* en t'excusant."],
  ['triomphe', "Même ta *capote* s'est barrée avant la fin."],
  ['hanches', "Arrête de me *toucher*, t'es déjà dur."],
  ['hanches', "T'as *rien* baisé depuis l'été. Et encore, c'était un transat."],
  ['pointe', 'Vire ton *doigt*, il pue le cul.'],
  ['pointe', "T'as vraiment une *gueule* de fond de capote."],
  ['pointe', "T'es le pote qu'on invite par *pitié*."],
  ['pointe', "Ton ex a *bien* fait. T'es une merde au pieu."],
  ['pointe', 'Bois. *Ferme* ta gueule. Et rebois.'],
  ['accueil', "Ferme ta *gueule* et joue."],
  ['accueil', "Regarde autour. Le plus *con*, c'est toi."],
  ['accueil', "Personne t'aime ici. *Personne.* Demande-leur."],
  ['accueil', 'Ce soir tu vas *chialer*. Et moi je vais filmer.'],
  ['reflechit', "J'ai vu ton *historique*. T'es un grand malade."],
  ['reflechit', "Ta mère m'a tout *raconté*. Même elle, elle a honte."],
  ['reflechit', "Je cherche un truc *bien* chez toi. Non. Rien."],
  ['reflechit', "Ton *âme* ? Garde-la. J'ai déjà des chiottes."],
  ['triomphe', '*Ta gueule !* Voilà. Ça fait du bien.'],
  ['triomphe', "T'as déjà *perdu*. Comme d'hab, grosse merde."],
  ['triomphe', "Continue à me *tripoter*, t'auras rien d'autre ce soir."],
  ['triomphe', 'Le premier qui *gerbe* paye sa tournée.'],
  ['hanches', "Tu sers à *rien*. Même bourré t'es chiant."],
  ['hanches', "T'es pas *drôle*. T'es juste bourré."],
  ['hanches', 'Encore *toi* ? Putain, mais crève.'],
];
// Bonjour, à sa façon
export const ACCUEILS = [
  ['accueil', '*Salut*, grosse merde. Ton pseudo.'],
  ['pointe', "T'es *qui*, toi, sale merde ?"],
  ['hanches', "Oh *putain*, pas toi. Vas-y, ton nom."],
  ['triomphe', "*Bonsoir*, sac à foutre ! C'est quoi ton nom ?"],
  ['accueil', '*Bonjour*, connard. Écris ton nom et ferme ta gueule.'],
  ['pointe', "Wow, la *gueule*. Bon. Ton pseudo, déchet."],
];
// Quand le joueur traîne : de pire en pire, dans l'ordre. La dernière tranche est reprise au hasard.
export const LENTEUR = {
  pseudo: [
    ['hanches', "Bon. Ton *nom*, connard."],
    ['pointe', "T'es *sourd* ou t'es juste con ?"],
    ['pointe', "*Écris*, putain ! C'est ton prénom, grosse merde !"],
    ['triomphe', "Il sait pas *écrire* ! Oh le gros débile !"],
    ['pointe', '*Ton nom* ou je te chie dans la bouche !'],
    ['hanches', "Ton père aurait dû *finir* sur le drap."],
  ],
  pret: [
    ['pointe', '*Appuie*, gros con.'],
    ['hanches', "Le bouton *jaune*. T'es con à ce point ?"],
    ['triomphe', "*Jouer !* C'est écrit dessus, sale merde !"],
    ['pointe', "*Appuie*, putain ! T'as les doigts dans le cul ?"],
  ],
  choix: [
    ['hanches', "Y a *deux* boutons, abruti."],
    ['pointe', '*Choisis*, sac à merde. On attend que toi.'],
    ['triomphe', "T'es aussi *lent* au pieu ? Non, là t'es rapide."],
    ['pointe', '*Clique*, putain ! Ou rentre chez ta mère !'],
  ],
  code: [
    ['pointe', "*Quatre* lettres, connard. Pas un roman."],
    ['hanches', 'Demande à ton *pote*. Si c\'en est un.'],
    ['triomphe', "T'es déjà *bourré* ou t'es né comme ça ?"],
    ['pointe', 'Tape ce *putain* de code, grosse merde !'],
  ],
};
const crie = (nom) => `*${nom.replaceAll('*', '').replaceAll(' ', '* *')}*`;
// Après la photo
export const TRONCHES = [
  ['triomphe', 'Oh la *sale gueule* ! Ta mère a porté plainte ?'],
  ['hanches', "Putain, t'es *moche*. Vraiment moche."],
  ['pointe', "C'est ta *tête* ou ton cul ?"],
  ['reflechit', "Ah ouais. Je comprends que tu *bandes mou*."],
];
// L'écran photo
export const STUDIO = {
  attente: 'Autorise la *caméra*, connard.',
  direct: 'Mets ta sale *gueule* dans le cadre.',
  pris: '*Beurk.* Glisse et pince pour recadrer ta sale tronche.',
  refus: "Caméra *refusée*. T'as honte ? Envoie une photo.",
  absente: 'Pas de *caméra*, rapiat ? Envoie une photo.',
};
// Après « Jouer »
export const CHOIX = (nom) => ['hanches', `${crie(nom)} ? Nom de merde. Bon, tu *crées* ou tu rejoins ?`];
// Arrivé par le QR code : la partie l'attend déjà
export const INVITE = [
  ['accueil', "T'as *scanné*, donc t'as des potes. Je suis surpris. Ton pseudo ?"],
  ['pointe', "Ils t'attendent dans la *cellule*. Enfin, ils ont dit « ah oui, c'est vrai ». Ton pseudo ?"],
  ['triomphe', "*Bravo*, tu sais viser un carré. Maintenant, ton pseudo."],
];
// « Jouer » sans photo : l'écran photo s'ouvre ; s'il le referme, il n'entre pas.
export const SANS_PHOTO = [
  ['pointe', "Pas de *photo*, pas de jeu. Même moi j'ai dû montrer ma gueule."],
  ['hanches', "La *photo* est obligatoire. On veut savoir qui on insulte."],
  ['triomphe', "T'as *honte* ? T'as raison. Mais c'est photo ou dehors."],
];
export const CODE = ['pointe', 'Le *code*, connard. Quatre lettres.'];
export const CREATION = ['reflechit', 'Attends. Y a du *vomi* partout.'];
export const RECHERCHE = ['reflechit', 'Je *cherche*. Ferme ta gueule.'];
export const ECHECS = {
  inconnu: ['hanches', "Ce *code* existe pas. Relis. Et l'hôte doit rester sur le *jeu*, pas sur Tinder."],
  plein: ['triomphe', "C'est *plein* ! Ils ont rempli exprès. Vite. Très vite."],
  bloque: ['pointe', "Ça *bloque*. Mettez-vous sur le même Wi-Fi, bande de sauvages."],
  reseau: ['pointe', "Pas de *réseau*. Lève le bras. Plus haut. T'as l'air con. Réessaie."],
  fin: ['triomphe', "L'hôte s'est *barré*. Comme mon père. Pour des clopes aussi."],
  perdu: ['hanches', "T'as *déco*. Personne a remarqué. Remets le code."],
};
// Autour des mini-jeux
export const JEU = {
  manque: (n, min) => `Il manque *${n}* ${n > 1 ? 'connards' : 'connard'}. Faut être ${min === 3 ? 'trois' : 'cinq'}. Ramène ton livreur.`,
  complet: "Y a plus de *place*. Vire une carte d'abord.",
  fetards: "Les *Fêtards* bouchent les trous. Aucun talent. Comme moi.",
  touche: ' *Touche* les cartes pour les mettre ou les virer.',
  ouverture: { club: "Les portes *s'ouvrent*. Ça sent déjà le regret.", trous: 'Sortez vos *cerveaux*. Enfin, ceux qui en ont.' },
  arreter: "Tu *plantes* tout le monde ? Retouche la croix, lâche.",
  partir: "Tu te *barres* ? Retouche la croix. On dira du mal de toi.",
};
// Dans la cellule
export const CELLULE = {
  seul: "Fais scanner le *QR code* à tes potes. Si t'en as pas, parle au mur. Il écoute.",
  entre: (nom) => `Oh non. ${crie(nom)}. La moyenne du groupe vient de *chuter*.`,
  bienvenue: (nom) => `${crie(nom)}. Assieds-toi. Touche à *rien*, c'est de la location.`,
  coupe: "L'hôte a *disparu*. Sûrement aux chiottes. On l'attend, bouge pas.",
  retrouve: "C'est bon, l'hôte est *revenu*. Il s'est pas lavé les mains.",
  retour: "Retour au *trou*. Vous nous avez manqué. Non.",
  menu: "Choisis un *jeu*. Y en a deux. On s'est pas foulés.",
  attente: (nom) => `${crie(nom)} choisit. C'est comme ça que *l'Empire romain* est tombé.`,
  sort: (nom) => `${crie(nom)} s'est *barré*. On va pouvoir enfin en parler.`,
  // quand rien ne bouge
  lentSeul: ["T'as *zéro* pote, en fait. On est deux, du coup.", "Personne vient. Je peux *rester*, si tu veux. Non ? Ok.", "*Envoie* le code, putain. Ou va te coucher."],
  lentHote: ["Lance un *jeu*. Ils commencent à se parler. C'est affreux.", "On se fait *chier*. Même le décor s'emmerde, et c'est un mur.", "*Bouge-toi* ! Mon ex-femme était plus motivée, et elle me quittait !"],
  lentInvite: (nom) => [`${crie(nom)} fait *rien*. Comme au boulot, il paraît.`, "Profitez-en pour vous dire des trucs *sincères*. Je déconne. Buvez.", `Faites boire ${crie(nom)}. De l'eau. Puis le *reste*.`],
  lentMenu: ["Y a *deux* cartes. J'ai vu des huîtres décider plus vite.", "*Touche* une carte ! C'est pas un mariage, tu peux en changer !", "Un jeu où on *meurt*, un jeu où on écrit des *horreurs*. Choisis."],
};
