export type Uitdrukking = 'neutraal' | 'verdacht' | 'betrapt' | 'slachtoffer';

/** Keuzes per onderdeel; de avatarmaker gebruikt dezelfde lijsten. */
export const ONDERDELEN = {
  hoofd: ['rond', 'ovaal', 'lang', 'breed', 'hart', 'hoekig'],
  kapsel: ['kaal', 'dun', 'kort', 'scheiding', 'achterover', 'knotje', 'kuif', 'slordig', 'stekels', 'golven', 'krullen', 'warrig', 'bob', 'schouder', 'lang', 'steil', 'staart', 'vlecht', 'knot'],
  wenkbrauwen: ['dun', 'dik', 'recht', 'boog'],
  ogen: ['punt', 'open', 'amandel', 'zwaar', 'smal'],
  neus: ['klein', 'dop', 'recht', 'rechtrond', 'breed', 'spits'],
  mond: ['lach', 'tanden', 'grijns', 'lippen', 'klein', 'recht', 'duckface'],
  bril: ['rond', 'kat', 'recht', 'zacht', 'metaal'],
  baard: ['snorretje', 'snor', 'stoppels', 'baard', 'vol'],
  kleding: ['trui', 'noors', 'rits', 'sport', 'overhemd', 'streep', 'vest', 'jasje', 'jas', 'boswachter', 'brandweer', 'verpleging', 'hoodie', 'training', 'spencer', 'jurk'],
  hoed: ['kapitein', 'strohoed', 'vilthoed', 'pet', 'helm'],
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
  ...(u.baard === 'baard' || u.baard === 'vol' ? ['baard'] : []),
  ...(u.hoed ? ['hoed'] : []),
];
