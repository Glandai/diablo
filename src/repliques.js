// Tout ce que dit le diable. Chaque réplique : [position, texte]. *Entre étoiles* : crié, en gros et en rouge.
// Avec une chute : [position, amorce, position de la chute, chute]. La chute attend qu'on touche le diable ou la bulle.
//
// LE TON : il parle, il n'écrit pas. Deux phrases courtes maximum, pas de jeu de mots, pas de comparaison recherchée, il insulte en face.
// LES VANNES : l'amorce est une blague raciste (sexiste, homophobe…) que tout le monde connaît déjà ; la chute la casse net.
// Elle défonce soit le joueur qui l'avait finie dans sa tête, soit les gens de la blague, mais parce qu'ils sont cons, bourrés ou nuls,
// comme n'importe qui. Jamais pour leur origine, ni avec un cliché qui colle à leur origine.
export const VANNES = [
  ['reflechit', "Qu'est-ce qui est *noir* et qui vole ?", 'pointe', 'Un *corbeau*, sale raciste de merde.'],
  ['accueil', 'Un *Noir* et un *Arabe* en bagnole. Qui conduit ?', 'pointe', "Le *Noir*. Et il conduit comme une *merde*, ils sont dans le fossé."],
  ['reflechit', 'Un *Noir* court dans la rue. Il a volé quoi ?', 'pointe', "*Rien.* Il a la *chiasse*. Et c'est trop tard."],
  ['hanches', 'Un *Arabe* sonne chez toi à minuit. Il veut quoi ?', 'triomphe', "Il s'est *trompé* d'étage. Il est complètement bourré, ce con."],
  ['accueil', "Un *barbu* avec un gros sac à l'aéroport...", 'pointe', "Il a *raté* son vol. C'était hier. Quel con."],
  ['reflechit', 'Un *Juif* trouve cent balles par terre. Il fait quoi ?', 'hanches', 'Il les *rend*. Toi tu les aurais sniffés, raclure.'],
  ['accueil', 'Un *Chinois* et un chien entrent dans un resto...', 'pointe', "Le chien *s'assoit*. T'allais le dire, espèce de gros con."],
  ['hanches', 'Un *Rom* monte dans ton métro. Tu fais quoi ?', 'pointe', 'Tu planques ton *tel*. Il va au taf, fils de chien.'],
  ['reflechit', 'Un *Portugais* sur un chantier. Il fait quoi ?', 'triomphe', "Il s'est *perdu*. Il est dentiste, ce con."],
  ['accueil', 'Comment on appelle un *Noir* en Rolex ?', 'triomphe', '*Monsieur.* Et toi tu lui gares sa caisse, clochard.'],
  ['reflechit', 'Pourquoi les *femmes* savent pas conduire ?', 'pointe', "Elles savent. C'est *toi* qui t'es mangé un poteau à jeun."],
  ['hanches', 'Deux *mecs* à poil dans un lit. Ils font quoi ?', 'triomphe', "Ils *s'engueulent*. Y a un gros con qui a pris toute la couette."],
  ['reflechit', 'Une *trans* va aux toilettes. Elle fait quoi ?', 'pointe', "Elle *pisse*. Qu'est-ce que ça peut te foutre ?"],
  ['accueil', "Une *blonde*, c'est con comment ?", 'pointe', 'Moins que *toi*. Tu parles à un téléphone, abruti.'],
  ['hanches', 'Un *nain* ramène une meuf chez lui...', 'triomphe', "Il jouit en *dix secondes*. Comme un gros naze."],
  ['accueil', "Un mec en *fauteuil* arrive en boîte. Il se passe quoi ?", 'triomphe', "Il est *bourré*. Il a roulé sur le DJ, ce con."],
  ['reflechit', 'Un *Polonais* à six heures du mat dans un bar...', 'hanches', "C'est le *patron*. L'épave par terre, c'est toi."],
  ['hanches', 'Un *Corse* avec une cagoule. Il fait quoi ?', 'pointe', "Du *ski*. Et il s'est mangé un sapin, ce con."],
  ['accueil', 'Un *gros* monte dans un ascenseur...', 'triomphe', "Il *pète*. Et il descend au premier. Quel fumier."],
  ['accueil', 'Un *Blanc*, un *Noir* et un *Arabe* dans un train. Ils font quoi ?', 'triomphe', 'Langogne-Paris. Et ils ont *raté* l\'arrêt, ces trois cons.'],
  ['reflechit', 'Un *Juif*, un *Arabe* et un *Noir* entrent dans un bar...', 'hanches', "Ils cherchaient les *chiottes*. Y en a un qui s'est pissé dessus."],
  ['hanches', 'Un *Algérien* et un *Marocain* se battent. Qui gagne ?', 'triomphe', '*Personne.* Ils se battent comme des merdes. Y en a un qui chiale.'],
  ['accueil', 'Un *imam* et un *rabbin* jouent au foot...', 'triomphe', 'Zéro-zéro. Ils sont *nuls à chier*, tous les deux.'],
  ['reflechit', 'Deux *lesbiennes* au lit. Il se passe quoi ?', 'hanches', "*Rien.* Y en a une qui ronfle comme un tracteur."],
  ['accueil', 'Un *Japonais* monte sur scène au karaoké...', 'triomphe', 'Il chante comme une *merde*. Tout le monde s\'est barré.'],
  ['hanches', 'Tu veux une bonne vanne *raciste* ?', 'triomphe', "T'as dit *oui*. Devant tes potes. Quelle merde."],
];
// Le cul. Entre adultes consentants.
export const CUL = [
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
export const CHOIX = (nom, photo) => ['hanches', photo ? `${crie(nom)} ? Nom de merde. Bon, tu *crées* ou tu rejoins ?` : `${crie(nom)}, pas de photo ? T'es si *moche* que ça ?`];
export const CODE = ['pointe', 'Le *code*, connard. Quatre lettres.'];
export const CREATION = ['reflechit', 'Attends. Y a du *vomi* partout.'];
export const RECHERCHE = ['reflechit', 'Je *cherche*. Ferme ta gueule.'];
export const ECHECS = {
  inconnu: ['hanches', "Ce *code* existe pas, gros con. Relis."],
  plein: ['triomphe', "C'est *plein* ! Personne t'a attendu. Personne."],
  bloque: ['pointe', 'Ça *bloque*. Mettez-vous sur le même Wi-Fi, bande de cons.'],
  reseau: ['pointe', "T'as pas de *réseau*, clodo. Réessaie."],
  fin: ['triomphe', "L'hôte s'est *barré*. Quel fils de chien."],
  perdu: ['hanches', "T'as *déco*, connard. Remets le code."],
};
// Dans la cellule
export const CELLULE = {
  seul: "File le *code* à tes potes. Si t'en as, sale merde.",
  entre: (nom) => `Oh non. ${crie(nom)}. Qui a invité cette *merde* ?`,
  bienvenue: (nom) => `${crie(nom)}. Assieds-toi et ferme ta *gueule*.`,
  retour: 'Retour au *trou*, bande de merdes.',
  menu: 'Choisis un *jeu*, connard.',
  attente: (nom) => `${crie(nom)} choisit. Ça va être de la *merde*.`,
  sort: (nom) => `${crie(nom)} s'est *barré*. Tant mieux, il puait.`,
  // quand rien ne bouge
  lentSeul: ["T'as *zéro* pote, en fait.", "Personne vient. *Personne.* T'es une merde.", "*Envoie* le code, putain. Ou va te coucher."],
  lentHote: ['Lance un *jeu*, gros con.', "On se fait *chier*. C'est ta faute, connard.", '*Bouge-toi*, putain ! Tu fous la soirée en l\'air !'],
  lentInvite: (nom) => [`${crie(nom)} fout *rien*. Insultez-le.`, '*Buvez*, bande de merdes. Ça passera plus vite.', `Faites boire ${crie(nom)}. Cul *sec*, la grosse merde.`],
  lentMenu: ["C'est *six* cartes, abruti.", "*Choisis*, putain ! Tout le monde t'attend !", "Prends-en *une*, grosse merde ! On s'en branle !"],
};
