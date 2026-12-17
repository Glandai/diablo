// Tout ce que dit le diable. Chaque réplique : [position, texte]. *Entre étoiles* : crié, en gros et en rouge.
// Avec une chute : [position, amorce, position de la chute, chute]. La chute attend qu'on touche le diable ou la bulle.
//
// LE TON : l'esprit South Park. Une situation bête, prise très au sérieux, poussée trop loin. Tout le monde prend :
// le joueur, la société, le jeu, et surtout le diable lui-même (divorcé, fauché, coincé à animer des soirées).
// LES VANNES : l'amorce est une blague raciste (sexiste, homophobe…) que tout le monde croit connaître ; la chute part ailleurs,
// dans l'absurde ou dans la gueule de celui qui l'avait finie dans sa tête. On ne se moque jamais de quelqu'un pour son origine,
// son corps ou qui il aime, ni avec un cliché qui y colle. Pas d'insultes racistes, pas de vraies personnes, rien sur des mineurs.
export const VANNES = [
  ['reflechit', "Qu'est-ce qui est *noir* et qui vole ?", 'pointe', "Un *corbeau*. T'as hésité. On t'a tous vu hésiter."],
  ['accueil', "Un *Noir* et un *Arabe* en bagnole. Qui conduit ?", 'triomphe', "*Personne.* C'est une voiture autonome. Elle est déjà dans le lac."],
  ['reflechit', "Un *Noir* court dans la rue. Il a volé quoi ?", 'triomphe', "Il fait un *marathon*. Y a douze mille personnes. T'as appelé les flics."],
  ['hanches', "Un *Arabe* sonne chez toi à minuit. Il veut quoi ?", 'triomphe', "Te rendre ton *portefeuille*. Y avait deux euros. Il en a rajouté."],
  ['accueil', "Un *barbu* avec un gros sac à l'aéroport...", 'triomphe', "Du *levain*. Il en a parlé pendant tout le vol. Aucun survivant."],
  ['reflechit', "Un *Juif* trouve cent balles par terre. Il fait quoi ?", 'pointe', "Il cherche à qui c'est. Toi, t'as déjà crié « c'est à *moi* »."],
  ['accueil', "Un *Chinois* et un chien entrent dans un resto...", 'pointe', "Le *chien* a commandé. Il a mis deux étoiles. « Trop de croquettes. »"],
  ['hanches', "Un *Rom* monte dans ton métro. Tu fais quoi ?", 'triomphe', "C'est le *contrôleur*. T'as pas de ticket. C'est qui le voleur ?"],
  ['reflechit', "Un *Portugais* sur un chantier. Il fait quoi ?", 'triomphe', "Il est *perdu*. Il est prof de yoga. Maintenant, la grue respire."],
  ['accueil', "Comment on appelle un *Noir* en Rolex ?", 'pointe', "*Monsieur.* Et ta montre à toi, elle compte tes pas jusqu'au frigo."],
  ['reflechit', "Pourquoi les *femmes* savent pas conduire ?", 'pointe', "Elles savent. C'est toi qui as planté un *caddie*. Deux fois."],
  ['hanches', "Deux *mecs* à poil dans un lit. Ils font quoi ?", 'triomphe', "Ils montent le *lit*. Six heures. Il reste une vis. Ils divorcent."],
  ['reflechit', "Une *trans* va aux toilettes. Elle fait quoi ?", 'pointe', "*Caca.* Voilà. Dix ans de débats à la télé pour un caca."],
  ['accueil', "Une *blonde* entre dans une bibliothèque...", 'triomphe', "Elle l'a *achetée*. C'est ta propriétaire. Ton loyer augmente."],
  ['hanches', "Un *nain* ramène une meuf chez lui...", 'triomphe', "Elle est restée *onze ans*. La tienne a simulé un incendie."],
  ['accueil', "Un mec en *fauteuil* arrive en boîte. Il se passe quoi ?", 'triomphe', "C'est le seul à être *assis*. Tout le monde le déteste."],
  ['reflechit', "Un *Polonais* à six heures du mat dans un bar...", 'hanches', "Il *ouvre*. C'est son bar. Toi, tu dors dans le lave-vaisselle."],
  ['hanches', "Un *Corse* avec une cagoule. Il fait quoi ?", 'triomphe', "Il a *froid*, putain. On peut plus avoir froid dans ce pays ?"],
  ['accueil', "Un *gros* monte dans un ascenseur...", 'triomphe', "Il descend au *deux*. C'est tout. T'attendais quoi, espèce de monstre ?"],
  ['accueil', "Un *Blanc*, un *Noir* et un *Arabe* dans un train...", 'triomphe', "Quatre heures de *retard*. Enfin un truc qui rassemble le pays."],
  ['reflechit', "Un *Juif*, un *Arabe* et un *Noir* entrent dans un bar...", 'triomphe', "Le barman dit « c'est une *blague* ? ». Ils repartent. Il a fait faillite."],
  ['hanches', "Un *Algérien* et un *Marocain* se battent. Qui gagne ?", 'triomphe', "Le *vigile*. Il s'est endormi dessus. Sur les deux."],
  ['accueil', "Un *imam* et un *rabbin* jouent au foot...", 'triomphe', "Zéro-zéro. *Dieu* s'est fait chier. Il a mis du curling."],
  ['reflechit', "Deux *lesbiennes* au lit. Il se passe quoi ?", 'pointe', "Elles *dorment*, gros porc. Y en a une qui bosse à six heures."],
  ['accueil', "Un *Japonais* monte sur scène au karaoké...", 'triomphe', "La même *ballade*. Onze fois. Le micro a porté plainte."],
  ['accueil', "Un *Parisien* arrive à la campagne...", 'triomphe', "Il a porté plainte contre un *coq*. Le coq a pris six mois ferme."],
  ['reflechit', "Un *flic* tombe dans un trou...", 'triomphe', "Il a verbalisé le *trou*. Refus d'obtempérer."],
  ['hanches', "Un *curé*, un *banquier* et un *ministre* dans un avion en feu...", 'triomphe', "Un seul *parachute*. Ils ont créé une commission."],
  ['accueil', "Un *végan* et un mec en *crypto* entrent dans un bar...", 'triomphe', "Tout le bar est au *courant*. Le bar a brûlé. De lui-même."],
  ['hanches', "Tu veux une bonne vanne *raciste* ?", 'triomphe', "T'as dit *oui* dans ta tête. Tout le monde a entendu."],
  ['reflechit', "C'est l'histoire d'un gros *raciste*...", 'pointe', "Il a fait un test ADN : *huit pour cent* de tout. Il s'est insulté tout seul."],
];
// Le cul. Entre adultes consentants.
export const CUL = [
  ['accueil', "Hier soir, ta *mère* et moi...", 'triomphe', "On a fait un *Scrabble*. Elle a posé « déception ». Mot compte triple."],
  ['reflechit', "La différence entre ton *cul* et un parking ?", 'triomphe', "Le parking, y a des gens qui *attendent* pour rentrer."],
  ['reflechit', "On a passé tes draps à la *lumière noire*...", 'triomphe', "On a trouvé une *forme de vie*. Elle a demandé l'asile."],
  ['accueil', "Le cul avec toi, ça dure *combien* ?", 'triomphe', "*Huit secondes.* Dont six pour enlever la chaussette."],
  ['hanches', "Ton ex a laissé un *avis* sur toi...", 'triomphe', "« Livraison rapide. Colis plus *petit* que sur la photo. »"],
  ['accueil', "T'as déjà fait jouir *quelqu'un* ?", 'triomphe', "Ton *banquier*. À chaque découvert."],
  ['accueil', "Tu suces ou tu *avales* ?", 'triomphe', "T'as *réfléchi*. Deux secondes. C'est long, deux secondes."],
  ['hanches', "J'ai regardé ton *porno* d'hier soir.", 'pointe', "*Quarante minutes* à choisir. Onze secondes à finir. Une heure à pleurer."],
  ['reflechit', "La *sodomie*, tu connais ?", 'triomphe', "C'est comme un *créneau*. Doucement, et jamais devant tes potes."],
  ['accueil', "Ta dernière *pipe*, c'était quand ?", 'pointe', "Donnée ou *reçue* ? Parce que donnée, j'ai le ticket de caisse."],
  ['hanches', "Pourquoi tu baises dans le *noir* ?", 'triomphe', "L'autre l'a *demandé*. Par écrit. Avec un avocat."],
  ['reflechit', "Un *plan à trois*, ça te dit ?", 'triomphe', "Toi, ton ex et la *honte*. Ah non, ça, c'est juste ton mardi."],
  ['accueil', "Ton *sextoy* a laissé un mot.", 'triomphe', "Il s'est *syndiqué*. Il veut ses dimanches."],
  ['hanches', "T'as une haleine de *cul*.", 'pointe', "Le *cul* est vexé. Il va prendre un avocat."],
  ['reflechit', "Ton *crush* pense à toi quand il baise.", 'triomphe', "Ça l'aide à *tenir*. Avant, il pensait à des limaces."],
  ['hanches', "Tu *gémis* comment, toi ?", 'pointe', "Comme une *imprimante* de 1998. Tes voisins ont appelé l'assistance."],
  ['reflechit', "Y a un truc *énorme* dans ton slip.", 'triomphe', "Le *déni*."],
  ['accueil', "Le *point G*, tu sais où il est ?", 'pointe', "Même ton *GPS* a dit « faites demi-tour »."],
  ['hanches', "Quelqu'un ici veut te *baiser*.", 'triomphe', "Au *Monopoly*. Calme-toi."],
  ['accueil', "Un mec ramène *deux meufs* chez lui...", 'triomphe', "Elles se sont *mariées*. Il était témoin. Il a chialé."],
  ['reflechit', "Un couple *baise* dans les chiottes du bar...", 'triomphe', "La porte s'est *ouverte*. Le public a mis deux étoiles. « Trop de mime. »"],
  ['hanches', "Ta voisine a *gémi* toute la nuit...", 'pointe', "Elle montait une *armoire*. Et toi, t'as applaudi à la fin."],
  ['reflechit', "T'es plutôt *dessus* ou dessous ?", 'triomphe', "T'es plutôt « pardon, ça *m'arrive jamais* »."],
  ['reflechit', "C'est quoi ton *meilleur* coup ?", 'pointe', "Ta *main*. Et elle raconte partout que c'était par pitié."],
  ['accueil', "Tu veux savoir si le diable a une *grosse* bite ?", 'triomphe', "Elle est *fourchue*. Sur le papier, c'était une super idée."],
  ['hanches', "Tu sais pourquoi ma femme m'a *quitté* ?", 'triomphe', "Au lit, j'ai crié un *prénom*. Le mien."],
  ['accueil', "En enfer, on organise des *orgies*...", 'triomphe', "Que des *notaires*. Y a un diaporama. On signe en bas de chaque page."],
  ['reflechit', "J'ai essayé les *applis* de rencontre...", 'hanches', "Profession : *Satan*. J'ai eu que des gens du marketing."],
  ['hanches', "Ton *historique* est passé au tribunal...", 'triomphe', "Le juge a pris *perpétuité*. Volontairement."],
];
export const REPLIQUES = [
  ['reflechit', "J'étais le *prince des ténèbres*. Maintenant j'anime des apéros."],
  ['hanches', "Ce jeu a coûté *quarante balles*. Trente pour mes cornes."],
  ['pointe', "Mon psy dit que j'insulte par *amour*. Alors ta gueule, mon cœur."],
  ['triomphe', "Nos *avocats* ont lu cette réplique. Ils sont partis élever des chèvres."],
  ['accueil', "Aucun animal a été *maltraité* pour ce jeu. À part toi."],
  ['accueil', "T'es la preuve que Dieu *sous-traite*."],
  ['reflechit', "J'ai lu ton *dossier*. C'est un ticket de kebab."],
  ['pointe', "T'as une tête de *mot de passe oublié*."],
  ['hanches', "Arrête de me *toucher*. Les RH de l'enfer nous regardent."],
  ['triomphe', "J'ai vu la *peste* et deux guerres mondiales. Et puis ta coiffure."],
  ['accueil', "T'es pas *moche*. T'es en avance pour Halloween."],
  ['pointe', "Vire ton *doigt*. Il sent la raclette et le mensonge."],
  ['reflechit', "Ta *mère* m'a appelé. Elle voulait un échange. J'ai raccroché."],
  ['hanches', "On m'avait promis des *stars*. Et puis t'es arrivé, avec ta gueule."],
  ['triomphe', "*Ta gueule !* Pardon. C'est dans mon contrat."],
  ['reflechit', "L'enfer, c'est les *autres*. Mais là, c'est surtout toi."],
  ['pointe', "T'es du genre à *applaudir* quand l'avion atterrit."],
  ['accueil', "Ton *ange gardien* bosse chez moi, maintenant. Burn-out."],
  ['triomphe', "Continue d'appuyer. Au centième coup, il se passe *rien*. Comme au lit."],
  ['pointe', "Retire ta *main* de ton slip et joue. L'autre aussi."],
  ['hanches', "Je t'ai mis en *premier* sur ma liste. Des gens à éviter."],
  ['reflechit', "Un jour, tu seras *quelqu'un*. Pas ce soir. Pas cette décennie."],
  ['accueil', "Ton *âme* ? J'en ai trois comme ça au vide-grenier. Elles partent pas."],
  ['accueil', "Bois un verre d'*eau*, aussi. J'ai plus de place en bas, putain."],
  ['hanches', "J'ai pas de *genoux*. Regarde. Ils ont pas eu le budget."],
  ['triomphe', "Le plus *con* ici ? Regarde-les. Ils te regardent tous."],
  ['pointe', "Dans ce groupe, y a un *gros connard*. Si tu vois pas qui, dommage."],
  ['reflechit', "On a fait un *sondage* sur toi. Les gens ont répondu « qui ? »."],
  ['hanches', "Moi aussi j'ai raté ma vie. Mais moi, j'ai une *queue*."],
  ['triomphe', "Le premier qui *gerbe* écrit un mot d'excuse au tapis."],
];
// Bonjour, à sa façon
export const ACCUEILS = [
  ['accueil', "*Bonsoir*, connard. Moi c'est Satan. Et toi, ton pseudo ?"],
  ['pointe', "T'es *qui*, toi ? La sécu laisse vraiment entrer n'importe quoi."],
  ['hanches', "Oh *putain*. J'ai quitté l'enfer pour ça. Vas-y, ton nom."],
  ['triomphe', "*Bienvenue*, grosse merde ! C'est écrit sur mon prompteur. Ton nom ?"],
  ['accueil', "*Salut*. Écris ton nom. Le vrai. Non, mets un pseudo, t'as raison."],
  ['pointe', "Wow, la *gueule*. On va mettre un pseudo dessus, ce sera mieux."],
];
// Quand le joueur traîne : de pire en pire, dans l'ordre. La dernière tranche est reprise au hasard.
export const LENTEUR = {
  pseudo: [
    ['hanches', "Bon. Ton *nom*. C'est la question facile."],
    ['pointe', "T'as *oublié* ton prénom ? Regarde sur ton slip."],
    ['pointe', "*Écris*, putain ! J'ai un empire à gérer ! Enfin, j'avais."],
    ['triomphe', "Même un *chat* sur le clavier aurait déjà trouvé un pseudo !"],
    ['hanches', "Je suis *immortel*. Et pourtant, là, je me sens vieillir."],
    ['pointe', "Mets « *grosse merde* ». C'est libre. J'ai vérifié."],
  ],
  pret: [
    ['pointe', "*Appuie*, gros con."],
    ['hanches', "Le bouton *jaune*. Le seul. L'énorme. Celui-là."],
    ['triomphe', "Y a écrit *JOUER*. On a payé un mec pour l'écrire !"],
    ['pointe', "*Appuie*, bordel ! Des gens sont morts en attendant !"],
  ],
  choix: [
    ['hanches', "Y a *deux* boutons. Une chance sur deux. Même toi, tu peux."],
    ['pointe', "*Choisis*. C'est pas une rupture, c'est un bouton."],
    ['triomphe', "T'es aussi *lent* au lit ? Ah non. On m'a raconté."],
    ['pointe', "*Clique*, putain ! Mes flammes coûtent une blinde !"],
  ],
  code: [
    ['pointe', "*Quatre* lettres. Même « caca » ça rentre. C'est dire."],
    ['hanches', "Demande le code à un *pote*. Ah. Pardon. Sujet sensible."],
    ['triomphe', "T'es déjà *bourré* ou c'est ta configuration d'usine ?"],
    ['pointe', "Tape ce *putain* de code ! Même mon père sait le faire ! Et il est mort !"],
  ],
};
const crie = (nom) => `*${nom.replaceAll('*', '').replaceAll(' ', '* *')}*`;
// Après la photo
export const TRONCHES = [
  ['triomphe', "Oh la *sale gueule* ! Mon appareil a demandé un congé."],
  ['hanches', "Bon. Le filtre a fait ce qu'il a *pu*."],
  ['pointe', "On dirait un *avis de recherche*. Pour un hamster."],
  ['reflechit', "J'ai montré ta photo en *enfer*. Y a eu des départs."],
];
// L'écran photo
export const STUDIO = {
  attente: "Autorise la *caméra*. Promis, je montre à tout le monde.",
  direct: "Mets ta sale *gueule* dans le cadre. Toute la gueule.",
  pris: "*Beurk.* Glisse et pince pour recadrer les dégâts.",
  refus: "Caméra *refusée*. Je comprends, j'ai vu. Envoie une photo.",
  absente: "Pas de *caméra* ? T'es en 1840 ? Envoie une photo.",
};
// Après « Jouer »
export const CHOIX = (nom) => ['hanches', `${crie(nom)}. Tes parents ont *hésité* longtemps ? Bon : tu crées ou tu rejoins ?`];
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
export const CODE = ['pointe', "Le *code*. Quatre lettres. Comme « merde », mais en plus court."];
export const CREATION = ['reflechit', "Deux secondes. Y a encore du *vomi* d'hier."];
export const RECHERCHE = ['reflechit', "Je *cherche*. Mon stagiaire court. Il a pas de jambes."];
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
