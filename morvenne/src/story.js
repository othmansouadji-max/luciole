// =====================================================================
//  Données de l'histoire : textes, documents, énigmes, fins.
//  Ce fichier peut être modifié librement sans toucher au code du jeu.
// =====================================================================

export const TITLE = 'Le Château de Morvenne';

// Prologue : cartes de texte affichées sur fond noir
export const PROLOGUE = [
  'Automne 1923.',
  'Aurèle Vasseur, jeune restaurateur d\'art, reçoit une lettre de Maître Vautrin, notaire à Quimperlé.',
  '« Monsieur, la succession de feue la comtesse Isaure de Morvenne n\'a jamais été réglée. Le château est fermé depuis 1893. Je vous prie d\'en estimer les tableaux avant leur mise en vente. La grille sera ouverte. Ne tardez pas : la nuit tombe vite, là-bas. »',
  'Le domaine est noyé de brouillard. Personne au village n\'a voulu l\'y conduire.',
  'À peine a-t-il franchi le seuil que la grille se referme dans son dos.\nPuis la grande porte claque. La cire des anciens scellés coule sur la serrure.',
];

// Documents cachés (8). Le numéro sert d'identifiant.
export const DOCS = {
  1: {
    title: 'Avis de la gendarmerie',
    where: 'Grand hall',
    text: `GENDARMERIE NATIONALE — Brigade de Morvenne
Le 18 octobre 1891

AVIS DE RECHERCHE

Lucien de MORVENNE, âgé de huit ans, fils de Madame la comtesse Isaure de Morvenne, est porté disparu depuis la nuit d'orage du 17 au 18 octobre.

Cheveux châtains, chemise de nuit blanche. L'enfant serait sorti de la nursery pendant l'incendie de l'aile est.

Madame la comtesse refuse que l'on fouille les décombres. Elle affirme que son fils « se cache » et qu'il « reviendra quand on aura cessé de le chercher ».

Toute personne disposant d'un renseignement est priée de se présenter à la brigade.`,
  },
  2: {
    title: 'Dessin d\'enfant',
    where: 'Salle à manger',
    drawing: 0,
    text: `Un dessin aux craies grasses. Une grande dame en rouge, un petit garçon en bleu, un soleil jaune.

En dessous, d'une écriture appliquée et tordue :

« Maman et moi pour mon aniversère.
Le 3 avril j'ai eu 8 ans.
Maman dit que je suis son trésor
et qu'on garde les trésors dans un coffre. »

— Lucien`,
  },
  3: {
    title: 'Arbre généalogique des Morvenne',
    where: 'Bibliothèque',
    text: `LIGNÉE DES COMTES DE MORVENNE
(recopiée de la main du chapelain, 1890)

Gaspard de Morvenne ........ né en 1779
   │
Edmond de Morvenne ......... né en 1846
   épouse
Isaure de Kerlan ........... née en 1858
   │
Lucien de Morvenne ......... né en 1883

Note en marge, à l'encre plus récente :
« Dans la galerie, que la lignée se lise comme on lit un livre : de l'aïeul à l'enfant. Edmond n'aurait pas supporté de voir son portrait mal accroché. »`,
  },
  4: {
    title: 'Journal d\'Isaure — I',
    where: 'Galerie des portraits',
    text: `20 octobre 1891

Ils disent qu'il est mort. Ils ne savent rien.
Lucien se cache, comme il le faisait toujours quand l'orage grondait. Il attend que la maison se taise.

Alors j'ai fait sceller les portes. Toutes. Plus personne n'entrera, plus personne ne fouillera, plus personne ne me le prendra.

J'ai rangé ce qui compte dans mon coffre. Le code est le jour et le mois où il m'a été donné, je ne risque pas de l'oublier.

Et j'ai démonté sa boîte à musique. Quatre notes, quatre pièces, cachées dans la maison. Tant qu'elle ne jouera pas, il ne s'endormira pas. Tant qu'il ne dormira pas, il ne pourra pas partir.`,
  },
  5: {
    title: 'Journal d\'Isaure — II',
    where: 'Chambre de la Comtesse',
    text: `Novembre 1891 (?)

J'entends ses pas dans l'aile est, la nuit. Je laisse une bougie allumée pour lui, comme il les aimait.
Il disait que les flammes dansaient. Il voulait toujours que j'allume le grand chandelier de la nursery.

Je ne dors plus. Je veille.
Les domestiques sont partis. Berthe la dernière. Elle pleurait, elle voulait me parler de « cette nuit-là ».
Je l'ai chassée.

Si quelqu'un entre ici, il viendra pour lui. Je le sais.`,
  },
  6: {
    title: 'Lettre de Mademoiselle Berthe, gouvernante',
    where: 'Nursery',
    text: `Madame,

Puisque vous refusez de m'entendre, je vous l'écris.

Cette nuit-là, Lucien avait peur de l'orage. Il m'a supplié d'allumer le chandelier. Je l'ai fait. J'aurais dû rester.
La foudre a frappé le toit, la maison a tremblé et le chandelier est tombé sur les rideaux. Le feu a pris en un instant.

Je suis montée. Je n'ai pas pu entrer. Quand les hommes du village ont éteint l'incendie, au matin, ils l'ont trouvé près du berceau, sa boîte à musique contre lui.

Il ne se cache pas, Madame. Il repose dans la crypte, auprès de son père. Le chapelain l'y a porté pendant que vous attendiez à la fenêtre.

Pardonnez-moi.
Berthe`,
  },
  7: {
    title: 'Dessin brûlé',
    where: 'Aile est',
    drawing: 1,
    text: `Un dessin à moitié consumé, retrouvé sous un bureau noirci.

Un grand chandelier, des flammes dessinées en orange, et beaucoup de rouge en dessous.

« Les bougies dansent.
Maman dit que je ne dois pas les toucher.
J'ai pas peur de l'orage quand elles dansent. »`,
  },
  8: {
    title: 'Registre du chapelain',
    where: 'Crypte',
    text: `REGISTRE DES INHUMATIONS — Chapelle de Morvenne

1832 — Gaspard de Morvenne, comte.
1886 — Edmond de Morvenne, comte, tombé à Tonkin. Tombe sans corps.
1891 — Lucien de Morvenne, huit ans. Inhumé de nuit, le 19 octobre, sans que sa mère y consente. Que Dieu me pardonne.
1893 — Une tombe est préparée pour Madame Isaure. Elle reste vide : personne n'ose plus entrer au château.

Sur la grille de l'ossuaire, j'ai fait graver les paroles de l'ancienne veillée :
« Que veillent la mère et l'enfant ; que dorment les pères. »
Il faut allumer leurs cierges, et éteindre les autres.`,
  },
};

// Lettre finale (fin secrète : 8 documents lus)
export const SECRET_LETTER = {
  title: 'La dernière lettre d\'Isaure',
  text: `À celui qui entendra la berceuse,

Je savais. Au fond de moi, je l'ai toujours su.
J'ai scellé les portes parce que tant qu'elles restaient fermées, il pouvait encore être là, quelque part, dans une pièce que je n'avais pas ouverte.

J'ai caché les notes parce que la berceuse était la dernière chose que je lui chantais. La jouer, c'était le laisser s'endormir pour de bon.

Si tu lis ceci, c'est que tu as tout lu. Tu connais Berthe, le chandelier, la crypte. Tu en sais plus que moi, qui ai refusé de savoir.

Merci de l'avoir bercé à ma place.
Ouvre les volets en partant. Il aimait la lumière du matin.

— Isaure`,
};

// Inscriptions lisibles (non comptées dans les 8 documents)
export const READS = {
  partition: {
    title: 'Partition déchirée',
    text: `Une partition manuscrite, « Berceuse pour Lucien ». Les portées ont été arrachées en quatre morceaux.

Au dos, d'une main tremblante :
« Quatre notes, quatre pièces de sa boîte à musique.
Je les ai cachées là où personne ne les cherchera.
La boîte attend sur l'autel de la chapelle. »`,
  },
  lignee: {
    title: 'Plaque de la galerie',
    text: `Une plaque de laiton sous le panneau central :

« QUE LA LIGNÉE SE LISE COMME ON LIT UN LIVRE. »

Les quatre portraits semblent avoir été décrochés et raccrochés au hasard.`,
  },
  grille: {
    title: 'Grille de l\'ossuaire',
    text: `Une lourde grille de fer forgé, sans serrure. Au-dessus, une inscription gravée :

« QUE VEILLENT LA MÈRE ET L'ENFANT ;
QUE DORMENT LES PÈRES. »

Quatre leviers de bronze se dressent au pied des tombeaux.`,
  },
  porte: {
    title: 'La grande porte',
    text: 'La porte est scellée par une cire noire qui semble encore chaude. Impossible de l\'ouvrir.',
  },
};

// Notes de la berceuse (pièces de la boîte à musique)
export const NOTES = [
  { name: 'Note I — Le cylindre', short: 'Cylindre' },
  { name: 'Note II — Le peigne d\'acier', short: 'Peigne' },
  { name: 'Note III — La clé de remontage', short: 'Clé de remontage' },
  { name: 'Note IV — La danseuse', short: 'Danseuse' },
];

// Mélodie de la berceuse (demi-tons par rapport à La 220 Hz, durée en temps)
// Chaque note retrouvée joue la phrase correspondante.
export const LULLABY = [
  [[7, 1], [5, 0.5], [3, 0.5], [5, 1], [0, 1]],
  [[3, 1], [5, 0.5], [7, 0.5], [8, 1.5], [7, 0.5]],
  [[5, 1], [3, 0.5], [2, 0.5], [3, 1], [-2, 1]],
  [[0, 1], [2, 0.5], [3, 0.5], [5, 1], [3, 0.5], [2, 0.5], [0, 2]],
];

// Objets
export const KEYS = {
  cle_biblio: 'Clé de la bibliothèque',
  cle_nursery: 'Clé noircie de l\'aile est',
  cle_crypte: 'Clé de la crypte',
};

// Énigmes
export const PUZZLES = {
  // Galerie : ordre des portraits de gauche à droite
  portraits: {
    order: ['gaspard', 'edmond', 'isaure', 'lucien'],
    start: ['isaure', 'lucien', 'gaspard', 'edmond'],
    info: {
      gaspard: { name: 'Gaspard', dates: '1779 – 1832', hue: 30 },
      edmond: { name: 'Edmond', dates: '1846 – 1886', hue: 210 },
      isaure: { name: 'Isaure', dates: '1858 – ?', hue: 350, woman: true },
      lucien: { name: 'Lucien', dates: '1883 – ?', hue: 50, child: true },
    },
  },
  // Coffre de la chambre : jour + mois de naissance de Lucien
  safeCode: '0304',
  // Crypte : leviers (true = cierge allumé)
  levers: {
    names: ['Gaspard', 'Edmond', 'Isaure', 'Lucien'],
    start: [true, false, false, false],
    solution: [false, false, true, true],
  },
};

// Murmures de la Veilleuse (affichés en sous-titres si l'option est active)
export const WHISPERS = {
  patrol: [
    'Lucien… mon ange, où te caches-tu ?',
    'Il fait si froid dans cette maison…',
    'Chut… il dort. Il dort.',
    'Je laisse une bougie, tu vois ? Pour toi.',
    'Ne crains pas l\'orage, mon cœur.',
  ],
  investigate: [
    'Qui est là ?',
    'J\'ai entendu… quelqu\'un.',
    'Lucien ? C\'est toi ?',
  ],
  chase: [
    'Tu ne me le prendras pas !',
    'RENDS-LE-MOI !',
    'Voleur… voleur d\'enfant !',
  ],
  search: [
    'Je sais que tu es là.',
    'Tu ne peux pas te cacher éternellement.',
    'Montre-toi…',
  ],
  catch: [
    '« Il est à moi. »',
    '« Personne ne me le prendra. »',
    '« Tu ne sortiras pas d\'ici. »',
  ],
};

// Messages de jeu
export const MSG = {
  locked: 'C\'est verrouillé.',
  lockedKey: (k) => `Verrouillé. Il faut : ${k}.`,
  unlocked: (k) => `Vous déverrouillez la porte avec : ${k}.`,
  oneWay: 'Elle est verrouillée de l\'autre côté.',
  oneWayOpen: 'Vous tirez le verrou. Un raccourci s\'ouvre.',
  sealedFront: 'La cire noire scelle la grande porte. Impossible de l\'ouvrir.',
  sealedChapel: 'La porte de la chapelle est scellée de l\'autre côté.',
  burned: 'La porte calcinée cède dans un craquement.',
  oil: 'Fiole d\'huile : la lanterne est remplie.',
  oilFull: 'La lanterne est déjà pleine.',
  noOil: 'La lanterne est à sec.',
  saved: 'Vous allumez les bougies. Partie sauvegardée.',
  savedAgain: 'Les flammes veillent. Partie sauvegardée.',
  drawerEmpty: 'Vide.',
  safeOpen: 'Le coffre s\'ouvre dans un déclic.',
  safeWrong: 'Rien ne se passe.',
  portraitPick: 'Vous décrochez le portrait. Choisissez où l\'accrocher.',
  portraitDone: 'Un mécanisme cliquette derrière le panneau central…',
  leverDone: 'La grille de l\'ossuaire se soulève dans un fracas de chaînes.',
  noteFound: (n) => `Vous avez trouvé : ${n}`,
  allNotes: 'Les quatre notes sont réunies. La boîte à musique attend dans la chapelle.',
  boxNeedNotes: (n) => `La boîte à musique est incomplète (${n}/4 notes).`,
  boxAssembled: 'Vous remettez les quatre pièces en place. Au loin, la cire de la grande porte se met à fondre.',
  hideTip: 'Maintenez [Espace] pour retenir votre souffle. [E] pour sortir.',
  caught: 'Elle vous a trouvé…',
  ghostSaw: 'Elle vous a vu entrer.',
};

// Objectifs : affichés dans le journal selon les drapeaux de la partie
export const OBJECTIVES = [
  { id: 'sortir', text: 'Trouver une autre sortie : la grande porte est scellée.', done: f => f.notesObjective },
  { id: 'fouiller', text: 'Fouiller le rez-de-chaussée. La porte de la bibliothèque est verrouillée.', show: f => true, done: f => f.hasKey_cle_biblio },
  { id: 'veilleuse', text: 'Ne pas se faire voir par la Veilleuse. Se cacher dans les armoires et les malles, éteindre la lanterne [F].', show: f => f.ghostRevealed },
  { id: 'notes', text: 'Retrouver les 4 notes de la berceuse', show: f => f.notesObjective, done: f => f.notes >= 4, count: true },
  { id: 'portraits', text: 'Remettre les portraits de la galerie dans l\'ordre.', show: f => f.seenGalerie, done: f => f.portraitsSolved },
  { id: 'coffre', text: 'Ouvrir le coffre de la Comtesse.', show: f => f.seenSafe, done: f => f.safeOpen },
  { id: 'crypte', text: 'Trouver la clé de la crypte.', show: f => f.hasKey_cle_nursery, done: f => f.hasKey_cle_crypte },
  { id: 'leviers', text: 'Ouvrir la grille de l\'ossuaire.', show: f => f.seenGrille, done: f => f.grille_ouverte },
  { id: 'chapelle', text: 'Assembler la boîte à musique sur l\'autel de la chapelle.', show: f => f.notes >= 4, done: f => f.boxAssembled },
  { id: 'choix', text: 'Jouer la berceuse… ou emporter la boîte et fuir par la grande porte.', show: f => f.boxAssembled },
];

// Fins
export const ENDINGS = {
  good: {
    title: 'Fin apaisée — La Berceuse',
    text: `La berceuse s'élève sous les voûtes. Quatre notes, puis les autres, fragiles comme une flamme.

Une petite silhouette lumineuse apparaît devant l'autel. Un enfant en chemise de nuit, qui frotte ses yeux.

La Veilleuse s'arrête sur le seuil. Sa bougie tremble. Elle tend les bras.
Lucien court vers elle.

Ils s'éteignent ensemble, doucement, comme on souffle une bougie après l'histoire du soir.

Au rez-de-chaussée, toutes les portes s'ouvrent. Dehors, l'aube se lève sur Morvenne.`,
  },
  dark: {
    title: 'Fin sombre — Le Voleur',
    text: `Vous serrez la boîte contre vous et franchissez la grande porte. L'air froid, le brouillard, la grille.

Derrière vous, des pas lents. Toujours à la même distance.

Vous ne vous retournez pas sur la route. Ni dans le train. Ni chez vous, cette nuit-là, quand une bougie s'allume seule dans le couloir.

« Rends-le-moi. »`,
  },
  secret: {
    title: 'Fin secrète — La Dernière Lettre',
    text: `La berceuse s'élève. Lucien apparaît, et cette fois la Veilleuse ne s'arrête pas sur le seuil : elle s'agenouille, et pour la première fois depuis trente ans, elle pleure.

Avant de s'effacer, elle pose sur l'autel une lettre jaunie, scellée de cire noire.`,
  },
};
