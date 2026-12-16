// Tout ce que dit le diable. Chaque réplique : [position, texte]. *Entre étoiles* : crié, en gros et en rouge.
// Avec une chute : [position, amorce, position de la chute, chute]. La chute tombe toute seule, ou dès qu'on touche le diable.
//
// LA RÈGLE DES VANNES LIMITES : l'amorce sent la blague raciste, sexiste ou homophobe ; la chute ne l'est jamais.
// Les gens de la blague font un truc normal (ou mieux que toi), et c'est celui qui attendait le pire qui prend.
export const VANNES = [
  ['reflechit', 'Un *Noir*, un *Arabe* et un *Français* dans un train. Ils font quoi ?', 'hanches', 'Langogne-Paris. Avec *deux heures* de retard, comme tout le monde.'],
  ['accueil', 'Un *Juif*, un *musulman* et un *catho* entrent dans un bar...', 'pointe', "Ils boivent un coup. T'attendais *quoi*, gros tordu ?"],
  ['reflechit', 'Comment on appelle un *Noir* qui pilote un avion ?', 'pointe', "Un *pilote*. Putain, mais qu'est-ce qui cloche chez toi ?"],
  ['hanches', 'Deux *gays* dans un ascenseur. Devine ce qu\'ils font...', 'triomphe', 'Ils montent au *quatrième*. Range ton imagination, gros porc.'],
  ['accueil', 'Un *Roumain*, un *Algérien* et un *Malien* en voiture. Qui conduit ?', 'pointe', "Celui qu'a *pas bu*. Prends-en de la graine, l'éponge."],
  ['reflechit', "C'est un *Rom* qui repère ton portefeuille...", 'hanches', "Il te le *rend*. Tu l'avais fait tomber, sombre merde."],
  ['hanches', 'Une *femme* au volant tente un créneau...', 'triomphe', "Du *premier coup*. Toi, t'as encore niqué ta jante."],
  ['accueil', 'Un *Asiatique* en cours de maths. Il a combien ?', 'triomphe', "*Quatre.* Il s'en branle, il fait du théâtre."],
  ['reflechit', 'Que fait un *Portugais* tout seul sur un toit ?', 'accueil', "Il regarde les *étoiles*. C'est beau. Toi, t'as pensé au chantier."],
  ['pointe', 'Une *lesbienne*, une *trans* et une *féministe* montent une étagère...', 'hanches', "En *vingt minutes*. Toi, il te reste six vis et t'as pleuré."],
  ['accueil', 'Un *imam*, un *rabbin* et un *curé* sur un bateau. Qui tombe ?', 'triomphe', "*Personne.* Ils ont des gilets. C'est pas des cons, eux."],
  ['reflechit', 'Un *nain* entre dans un bar...', 'pointe', 'Il commande et il *paye sa tournée*. Lui. Espèce de rat.'],
  ['hanches', 'Un type en *fauteuil roulant* entre en boîte...', 'triomphe', "Il pécho *deux fois*. Toi, t'es rentré avec un kebab."],
  ['accueil', 'Combien de *Belges* pour changer une ampoule ?', 'hanches', "*Un.* C'est une ampoule, pas une fusée, ducon."],
  ['reflechit', 'Une *blonde* entre dans une bibliothèque...', 'pointe', "Elle finit sa *thèse*. T'as lu quoi, toi, cette année ? Le menu ?"],
  ['accueil', 'Comment on appelle un *Arabe* en costard au tribunal ?', 'triomphe', "*Maître.* C'est ton avocat, et même lui te trouve con."],
  ['hanches', 'Un *Corse*, un lundi matin, huit heures...', 'pointe', "Il est au *boulot*. Et toi, t'as encore posé ton lundi, loque."],
  ['reflechit', "J'en ai une *horrible* sur les minorités. Tu la veux ?", 'pointe', "T'as dit *oui* dans ta tête. Je t'ai vu. Fumier."],
  ['accueil', 'Un *aveugle* et un *sourd* vont au resto...', 'hanches', "Ils *partagent* l'addition. Toi, t'as « oublié ta carte »."],
  ['hanches', "Tu veux une vraie blague *raciste* ?", 'triomphe', 'Non. Je suis le *diable*, pas ton oncle à Noël.'],
];
export const REPLIQUES = [
  ['accueil', 'Bienvenue en *enfer*. Ça pue, mais ça vient de toi.'],
  ['accueil', 'Ce soir tout est permis. Sauf ta *chemise*.'],
  ['accueil', "Bois un coup. T'es *chiant* quand t'es sobre."],
  ['accueil', "Regarde tes potes. Y en a un qui peut pas te *blairer*."],
  ['pointe', "Enlève ton *doigt* de là, on sait pas où il a traîné."],
  ['pointe', "Toi, t'as une tête à relancer ton *ex* à trois heures."],
  ['pointe', 'Ta dignité ? Elle est partie *vomir* sans toi.'],
  ['pointe', 'Le premier qui pleure nettoie les *chiottes*.'],
  ['reflechit', "J'ai lu ton *historique*. Même moi, j'ai prié."],
  ['reflechit', "Ton *âme* ? J'en donne trois clopes et un briquet vide."],
  ['reflechit', "J'ai vu naître la *peste*. T'es pas loin derrière."],
  ['reflechit', "Je cherche ta *qualité*. Au singulier. Je cherche toujours."],
  ['triomphe', "*Santé !* Enfin, vu ta gueule, c'est trop tard."],
  ['triomphe', "*Encore !* Tripote-moi, c'est ton seul plan de la soirée."],
  ['triomphe', 'On va détruire des *amitiés*. Et deux ou trois foies.'],
  ['triomphe', '*Ha ha ha !* Pardon. Je pensais à ta vie sexuelle.'],
  ['hanches', "Tu me *touches* encore et je facture, gros pervers."],
  ['hanches', "Mon costard vaut plus que ta *lignée* entière."],
  ['hanches', "Règle un : je gagne. Règle deux : ta *gueule*."],
  ['hanches', "T'as le charisme d'un *slip* mouillé. Continue, c'est fascinant."],
];
// Bonjour, à sa façon
export const ACCUEILS = [
  ['accueil', '*Bonjour*, sous-merde. Écris ton pseudo.'],
  ['pointe', "Tiens, un *déchet*. Il a un nom, le déchet ?"],
  ['hanches', '*Salut*, raclure de bidet. Ton pseudo, et vite.'],
  ['triomphe', "*Bonsoir*, erreur de capote ! C'est quoi ton nom ?"],
  ['accueil', 'Enchanté, *furoncle*. Je t\'appelle comment ?'],
  ['pointe', "Ah, t'es venu avec ta *gueule*. Dommage. Ton pseudo ?"],
];
// Quand le joueur traîne : de pire en pire, dans l'ordre. La dernière tranche est reprise au hasard.
export const LENTEUR = {
  pseudo: [
    ['hanches', "Ton *nom*. C'est la seule question facile de ta vie."],
    ['reflechit', "J'ai vu des *cadavres* plus vifs. Et plus frais."],
    ['pointe', "*Tape*, espèce de moule sous calmants !"],
    ['triomphe', "T'as oublié ton *prénom* ? Ta mère aussi, remarque."],
    ['pointe', '*Magne-toi*, pustule ! Ton pseudo ou ton foie !'],
    ['hanches', "Le *sperme* de ton père a moins hésité. Il aurait dû."],
  ],
  pret: [
    ['pointe', "Le bouton *jaune*, demeuré. Celui qui brille."],
    ['hanches', "T'attends une *invitation* écrite, fond de poubelle ?"],
    ['triomphe', '*Appuie !* Même un gland saurait le faire. Et tu en es un.'],
    ['reflechit', "Je vieillis. Et je suis *immortel*, connard."],
  ],
  choix: [
    ['hanches', "*Deux* boutons. Deux. Et tu bloques, pauvre tache."],
    ['reflechit', 'Je regarde ton cerveau *ramer*. On dirait un pédalo.'],
    ['pointe', '*Choisis*, sac à pus ! Tes potes ont soif !'],
    ['triomphe', "J'ai connu des *huîtres* avec plus d'initiative."],
  ],
  code: [
    ['pointe', "*Quatre lettres.* Comme « cons ». Ça devrait te parler."],
    ['reflechit', "Tu sais *lire*, ou on t'a fini à la pisse ?"],
    ['hanches', "Demande le code à l'*hôte*, bouse sur pattes."],
    ['triomphe', '*Allô ?* Y a quelqu\'un dans cette grosse tête vide ?'],
  ],
};
const crie = (nom) => `*${nom.replaceAll('*', '').replaceAll(' ', '* *')}*`;
// Après la photo
export const TRONCHES = [
  ['triomphe', "Oh la *gueule* ! J'ai des damnés qui vont porter plainte."],
  ['hanches', "J'ai vu *pire*. Mais c'était après l'autopsie."],
  ['pointe', "T'as une tête à *digérer* bruyamment."],
  ['reflechit', "C'est ton *visage* ou t'as renversé un truc dessus ?"],
];
// L'écran photo
export const STUDIO = {
  attente: 'Autorise la *caméra*, trouillard. Je te materai pas.',
  direct: 'Fourre ta *gueule* dans le cadre. Les yeux sur les yeux.',
  pris: '*Beurk.* Glisse et pince pour recadrer le désastre.',
  refus: "Caméra *refusée*. T'assumes pas ? Envoie une photo.",
  absente: "Pas de *caméra*, rapiat ? Envoie une photo.",
};
// Après « Jouer »
export const CHOIX = (nom, photo) => ['hanches', photo ? `${crie(nom)} ? Nom de merde. Tu *crées* ou tu t'incrustes ?` : `${crie(nom)}, sans photo ? T'es si *moche* que ça ?`];
export const CODE = ['pointe', "Le *code*. Quatre lettres. Sers-toi de ton neurone."];
export const CREATION = ['reflechit', 'Je nettoie la *cellule*. Le dernier a chié partout.'];
export const RECHERCHE = ['reflechit', 'Je cherche ta *cellule*. Touche à rien, sagouin.'];
export const ECHECS = {
  inconnu: ['hanches', "Ce *code* existe pas. T'es bourré ? Relis tes lettres."],
  plein: ['triomphe', "C'est *plein* ! Personne t'a gardé de place. Cheh."],
  bloque: ['pointe', 'Ça *bloque*. Mettez-vous sur le même Wi-Fi, bande de cons.'],
  reseau: ['pointe', "Pas de *réseau*. Paye ton forfait, rat. Et réessaie."],
  fin: ['triomphe', "L'hôte s'est *barré* ! Quelle petite merde."],
  perdu: ['hanches', "Liaison *perdue*. Reviens avec le code, boulet."],
};
// Dans la cellule
export const CELLULE = {
  seul: "File ce *code* à tes potes. Si t'en as.",
  entre: (nom) => `${crie(nom)} débarque. Planquez les *bouteilles*.`,
  bienvenue: (nom) => `Bienvenue au *trou*, ${crie(nom)}. Ça sent la pisse.`,
  retour: 'Retour au *trou*, bande de dégénérés.',
  menu: 'Choisis votre *supplice*. Et grouille, larve.',
  attente: (nom) => `${crie(nom)} choisit votre *supplice*. Buvez en attendant.`,
  sort: (nom) => `${crie(nom)} s'est *barré*. Bon débarras.`,
  // quand rien ne bouge
  lentSeul: ["Toujours *seul* ? Même tes potes t'ont mis en sourdine.", "Personne vient. C'est ton *haleine* ou ta personnalité ?", '*Envoie* le code, ermite. Ou pleure, mais fais un truc.'],
  lentHote: ["Lance un *jeu*, capitaine mollusque. On moisit.", "T'es l'*hôte* ou la plante verte, tas de mou ?", '*Bouge-toi*, étron ! Ils commencent à se parler !'],
  lentInvite: (nom) => [`${crie(nom)} dort. *Secouez-moi* cette limace.`, "Profitez-en pour *boire*, bande d'éponges.", `Votre hôte est une *merde*. Vous l'avez suivi. Réfléchissez.`],
  lentMenu: ["C'est des *cartes*, pas ton contrat de mariage. Choisis !", "T'en fous *partout* et t'as même pas commencé, limace.", '*Une carte*, sac à merde ! N\'importe laquelle !'],
};
