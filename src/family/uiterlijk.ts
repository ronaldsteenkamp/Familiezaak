export type Uitdrukking = 'neutraal' | 'verdacht' | 'betrapt' | 'slachtoffer';

/** Keuzes per onderdeel; de avatarmaker gebruikt dezelfde lijsten. */
export const ONDERDELEN = {
  hoofd: ['rond', 'ovaal', 'lang', 'breed', 'hart', 'hoekig', 'smal', 'vierkant', 'peer'],
  kapsel: ['kaal', 'dun', 'kort', 'scheiding', 'achterover', 'knotje', 'kuif', 'slordig', 'stekels', 'golven', 'krullen', 'warrig', 'bob', 'schouder', 'lang', 'steil', 'staart', 'vlecht', 'knot', 'millimeter', 'monnik', 'opgeschoren', 'vetkuif', 'hanenkam', 'matje', 'emo', 'bloempot', 'pony', 'afro', 'dreads', 'langekrullen', 'hogestaart', 'tweestaart', 'tweeknotjes', 'tweevlechten'],
  wenkbrauwen: ['dun', 'dik', 'recht', 'boog', 'borstel', 'boos', 'bezorgd', 'door'],
  ogen: ['punt', 'open', 'amandel', 'zwaar', 'smal', 'groot', 'slaperig', 'knipoog', 'kraal'],
  neus: ['klein', 'dop', 'recht', 'rechtrond', 'breed', 'spits', 'haak', 'wip', 'lang', 'knobbel'],
  mond: ['lach', 'tanden', 'grijns', 'lippen', 'klein', 'recht', 'duckface', 'tong', 'spleetje', 'scheef', 'pruil', 'zoen'],
  bril: ['rond', 'kat', 'recht', 'zacht', 'metaal', 'groot', 'zeshoek', 'lees', 'piloot', 'zon', 'hartjes', 'sterren', 'driedee', 'ski', 'duikbril', 'zwembril'],
  baard: ['snorretje', 'snor', 'stoppels', 'baard', 'vol', 'sik', 'ring', 'lang', 'vlechtbaard', 'krulsnor', 'walrus', 'bakkebaarden'],
  kleding: ['trui', 'noors', 'rits', 'sport', 'overhemd', 'streep', 'vest', 'jasje', 'jas', 'boswachter', 'brandweer', 'verpleging', 'hoodie', 'training', 'spencer', 'jurk', 'tshirt', 'polo', 'coltrui', 'ruit', 'hawaii', 'bloemetjes', 'tuinbroek', 'leer', 'regenjas', 'trenchcoat', 'badjas', 'tuniek', 'voetbal', 'wielrenner', 'judo', 'kok', 'politie', 'bouwvakker', 'piloot', 'smoking',
    'piraat', 'tovenaar', 'superheld', 'vampier', 'astronaut', 'ridder', 'koninklijk', 'prinses', 'kerst', 'cowboy', 'clown', 'skelet', 'mummie', 'dierenpak', 'duikpak', 'badpak', 'streepbadpak', 'zwemshirt', 'zwembroek'],
  hoed: ['kapitein', 'strohoed', 'vilthoed', 'pet', 'helm', 'petachter', 'zonneklep', 'muts', 'bontmuts', 'baret', 'bolhoed', 'hogehoed', 'vissershoed', 'zuidwester', 'cowboy', 'sombrero', 'detective', 'fez', 'tulband', 'hoofddoek', 'bandana', 'badmuts',
    'koksmuts', 'politie', 'bouwhelm', 'fietshelm', 'afgestudeerd', 'feesthoed', 'kerstmuts', 'propeller', 'kroon', 'piraat', 'tovenaar', 'heks', 'viking', 'ridder', 'astronaut', 'duikkap', 'nar',
    'beer', 'kat', 'konijn', 'kikker', 'haai', 'dino', 'eenhoorn', 'koe', 'pinguin'],
  versiering: ['strik', 'haarband', 'zweetband', 'speldje', 'bloem', 'bloemenkrans', 'tiara', 'zonnebril', 'oorwarmers', 'veer', 'kattenoren', 'konijnenoren', 'muizenoren', 'duivelshoorns', 'gewei', 'aureool', 'antennes'],
  extra: ['pleister', 'moedervlek', 'litteken', 'ooglapje', 'monocle', 'heldenmasker', 'mondkapje', 'clownsneus', 'snorharen', 'tijger', 'strepen', 'sterren', 'vampiertanden', 'pijp', 'lolly', 'roos', 'snorkel'],
  kettingvorm: ['hanger', 'fijn', 'parels'],
} as const;
type Keuze<K extends keyof typeof ONDERDELEN> = (typeof ONDERDELEN)[K][number];

/** Bouwstenen van een avatar. Alleen algemene onderdelen, niets over een echt persoon. */
export type Uiterlijk = {
  huid: string;
  haar: string;
  kapsel: Keuze<'kapsel'>;
  hoofd: Keuze<'hoofd'>;
  wenkbrauwen: Keuze<'wenkbrauwen'>;
  ogen: Keuze<'ogen'>;
  /** Alleen te zien bij amandelvormige ogen. */
  oogkleur?: string;
  neus: Keuze<'neus'>;
  mond: Keuze<'mond'>;
  bril?: Keuze<'bril'>;
  baard?: Keuze<'baard'>;
  blos?: boolean;
  sproeten?: boolean;
  headset?: boolean;
  rugzak?: boolean;
  kleding: Keuze<'kleding'>;
  kleur: string;
  hoed?: Keuze<'hoed'>;
  hoedkleur?: string;
  /** In het haar. Alleen te zien zonder hoed. */
  versiering?: Keuze<'versiering'>;
  versieringkleur?: string;
  /** Op of voor het gezicht. */
  extra?: Keuze<'extra'>;
  oorbel?: string;
  /** Kleur van de ketting. */
  ketting?: string;
  /** Zonder keuze een hanger. */
  kettingvorm?: Keuze<'kettingvorm'>;
  /** Hoe scheef het hoofd staat, in graden. */
  scheef?: number;
  /** Eigen kleur van deze persoon, ook voor notities. */
  achtergrond: string;
};

/** Wat er in een aanwijzing over iemand gezegd mag worden, afgeleid van wat je ziet. */
export const kenmerkenVan = (u: Uiterlijk): string[] => [
  ...(u.bril ? ['bril'] : []),
  // Een snor, stoppels of bakkebaarden zijn geen baard.
  ...(u.baard && ['baard', 'vol', 'sik', 'ring', 'lang', 'vlechtbaard'].includes(u.baard) ? ['baard'] : []),
  ...(u.hoed ? ['hoed'] : []),
];
