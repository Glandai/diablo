// Ce que dit le diable pendant la partie. *Entre étoiles* : crié. D'abord l'info, ensuite la vanne, et court.
// Les n et v reçus ici sont des pseudos déjà criés ; on ne connaît pas le genre des gens : « s'est fait », « a crevé ».
// Les agressions : des coups et du sang. JAMAIS rien de sexuel, jamais de drogue dans un verre à l'insu de quelqu'un.
export const crie = (n) => `*${n.replaceAll('*', '').replaceAll(' ', '* *')}*`;

export const CARTE = 'Touche ta *carte*. Et planque ton écran, les gens sont des merdes.';
export const VUE = 'La nuit, *tout le monde* répond aux questions. Seul le vrai rôle *compte*.';
// La question du tour de chaque rôle, la même pour tous.
export const QUESTION = {
  larpeur: 'Deux cartes traînent au *vestiaire*. Tu voles laquelle ?',
  organisateur: "Quels *deux* tu mets en couple ? Si l'un crève, l'autre aussi.",
  dj: 'De qui tu veux voir la *carte* ?',
  secu: 'Qui tu veux *protéger* cette nuit ?',
  agresseur: 'À qui tu veux *casser la gueule* ?',
  sam: "T'*espionnes* les Agresseurs ? Une chance sur quatre d'y passer.",
  barman: "Quelqu'un s'est fait *attaquer*. Tu fais quoi ?",
  toi: "C'est *toi* qu'ils attaquent ! Tu fais quoi ?",
  calme: "Personne s'est fait *attaquer*. Tu fais quoi ?",
  poison: 'Qui tu veux *empoisonner* ?',
  videur: "T'es *mort*. Mais t'emportes qui avec toi ?",
  heritier: 'À qui tu files ton *bracelet* VIP ?',
};
export const ATTEND = "C'est *noté*. On attend les autres.";
export const TRAINE = (n) => `On attend ${n}. Comme au *lit*, ça prend des plombes.`;
export const ATTEND_VIDEUR = (n) => `${n} était *Videur*. Ça choisit qui crever en partant.`;
export const ATTEND_HERITIER = (n) => `${n} était *VIP*. Ça choisit qui récupère le bracelet.`;
export const MORT = "T'es *mort*. Tu regardes et tu fermes ta gueule.";
export const SEUL = ["T'es en couple avec *personne*. Ta mère avait prévenu.", "T'es en couple avec *personne*. Le choc.", "T'es en couple avec *personne*. Même ton chien voit quelqu'un."];

/* ---------- Le matin ---------- */
export const TOI = "T'es *mort*. Bois un *shot*.";
export const MORTS_nuit = [
  (n) => `${n} a *crevé* cette nuit. Y en a jusqu'au *plafond*.`,
  (n) => `${n} a *crevé* cette nuit. On a retrouvé les *dents*. Pas la tête.`,
  (n) => `${n} a *crevé* cette nuit. Ça tient dans deux *sacs* de courses.`,
  (n) => `Oh mon Dieu, ils ont tué ${n} ! Bon. Qui veut son *vestiaire* ?`,
  (n) => `${n} a *crevé* cette nuit. Le DJ a même pas baissé le *son*.`,
  (n) => `${n} a *crevé* cette nuit. Le *kebab* d'en face a fait une promo.`,
  (n) => `${n} a *crevé* cette nuit. La serpillière a *démissionné*.`,
  (n) => `${n} a *crevé* cette nuit. Trois étoiles sur *Google*.`,
];
export const MORTS_poison = [
  (n) => `${n} a *crevé*. Le Barman a mis de la *javel*. Et une paille.`,
  (n) => `${n} a *crevé*. Cocktail du Barman : batterie, *piment*, rancune.`,
];
export const MORTS_lien = [
  (n, v) => `${n} *crève* aussi : en couple avec ${v}. Le cœur a pété. *Beurk*.`,
];
export const MORTS_videur = [(n, v) => `${v} emporte ${n} dans la *tombe*. Deux pour le prix d'un.`];
export const MORTS_fuite = [(n) => `${n} a quitté la *partie*. Ici, ça s'appelle *crever*.`];
export const MORTS_vote = [
  (n) => `Vous avez *buté* ${n}. La démocratie, c'est magnifique.`,
  (n) => `Vous avez *buté* ${n}. À la majorité. Comme des gens *bien*.`,
  (n) => `Vous avez *buté* ${n}. Bravo. Regardez la carte, bande de *génies*.`,
];
export const SADO = (n) => `${n} a *crevé* au premier tour et a *adoré* ça. Le Sadomaso *gagne* !`;
export const SADO_TOI = "T'es *mort* et t'as *gagné*, gros malade. Bois un *shot*.";
export const CALME = ['Personne a *crevé* cette nuit. Remboursez.', 'Zéro mort cette *nuit*. Même vos tueurs sont en *grève*.', "Personne a *crevé*. J'avais loué une *benne*, moi."];
export const VIP = (n) => `${n} est *VIP* : son vote compte *double*. Maintenant, accusez-vous.`;
export const HERITIER = (n) => `${n} devient *VIP*. Son vote compte *double*. Essuie le sang.`;

/* ---------- Le vote ---------- */
export const DEBAT = [
  "Qui est un *Agresseur* ? Accusez-vous. Sans preuve, c'est *meilleur*.",
  'Qui est un *Agresseur* ? Celui qui se tait. Ou celui qui *parle*.',
  "Cherchez l'*Agresseur*. Regardez celui qui *transpire*.",
  "Qui est un *Agresseur* ? Accuse ton *ex*. Au pire, c'est gratuit.",
];
export const ELECTION = 'Qui devient *VIP* ? Son vote comptera *double*. Oui, comme un riche.';
export const VOTE = "Qui on *bute* ce matin ? Un vrai *innocent*, si possible.";
export const VERDICT = (n, v) => `${n} prend *${v}* voix. C'est fini pour sa *gueule*.`;
export const EGALITE = (L) => `*Égalité* entre ${L}. On fait quoi ?`;
export const SECOND = (L) => `Deuxième tour : ${L}. Qui *prend* ?`;
export const PASSE = { vote: "Vous *passez*. Personne crève ce matin. Bande de *lâches*.", election: 'Vous *passez*. Pas de *VIP* ce matin.' };
export const AUCUNE = { vote: 'Personne a pris de *voix*. Personne crève. Quel *courage*.', election: 'Aucune *voix*. Pas de *VIP* ce matin. Vous faites pitié.' };
export const FINS = {
  agresseurs: 'Les *Agresseurs* ont gagné ! Plus un témoin. Plus une *dent*.',
  fetards: 'Les *Fêtards* ont gagné ! On a appris un truc, ce soir : *rien*.',
  couple: "Les *amoureux* ont gagné ! Tout le monde est mort, c'est *romantique*.",
  personne: 'Tout le monde est *mort*. Personne gagne. Même *moi*, je perds ma caution.',
};
