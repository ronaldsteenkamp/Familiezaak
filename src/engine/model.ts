export type Kant = 'A' | 'B';
export type Niveau = 'makkelijk' | 'normaal' | 'moeilijk';
export type OpeningSoort = 'raam' | 'deur' | 'hekje';

/** Alles wat de engine over een persoon hoeft te weten. Namen horen hier niet. */
export type Speler = { id: string; kant: Kant | null; kenmerken: readonly string[] };

export type Kamer = {
  id: string;
  naam: string;
  /** Leeg bij een naam die op zichzelf staat, zoals "oma's kamer". */
  lidwoord: 'de' | 'het' | '';
  /** "in de keuken", "op het dek" */
  voorzetsel: 'in' | 'op';
  buiten?: boolean;
  /** Hier staat bij voorkeur een duiker. */
  water?: boolean;
  /** Alleen bij een eigen locatie; anders kiest de tekening. */
  vloer?: string;
};
export type Voorwerp = { soort: string; cellen: readonly number[]; begaanbaar: boolean };
/** Opening in de bovenkant (h) of linkerkant (v) van vakje r,k. */
export type Opening = { soort: OpeningSoort; as: 'h' | 'v'; r: number; k: number };

/** Vakjes zijn genummerd: rij × n + kolom, vanaf linksboven. */
export type Kaart = {
  id: string;
  locatie: string;
  /** Alleen bij een eigen locatie. */
  naam?: string;
  n: number;
  kamers: readonly Kamer[];
  /** Per vakje de plaats van de kamer in `kamers`. */
  kamerVan: readonly number[];
  voorwerpen: readonly Voorwerp[];
  /** Per vakje de plaats in `voorwerpen`, of -1. */
  voorwerpOp: readonly number[];
  openingen: readonly Opening[];
  /** Eigen namen voor soorten voorwerpen op deze kaart. */
  benaming?: Readonly<Record<string, Benaming>>;
};
/** Leeg lidwoord: de naam staat op zichzelf, zoals bij een huisdier. */
export type Benaming = { naam: string; lidwoord: 'de' | 'het' | '' };

export type Windstreek = 'noord' | 'zuid' | 'oost' | 'west';
export type Richting = 'hoger' | 'lager' | 'links' | 'rechts';

/** Een feit over één verdachte. */
export type PersoonsFeit =
  | { type: 'inKamer'; kamer: string }
  | { type: 'nietInKamer'; kamer: string }
  | { type: 'op'; soort: string }
  | { type: 'enigeOp'; soort: string }
  | { type: 'naast'; soort: string }
  | { type: 'naastOpening'; soort: OpeningSoort }
  | { type: 'rij'; rij: number }
  | { type: 'kolom'; kolom: number }
  | { type: 'hoek' }
  | { type: 'alleen' }
  | { type: 'samen'; met: string }
  | { type: 'schuinNaast'; met: string }
  | { type: 'richting'; richting: Richting; van: string }
  /** Allebei tegelijk: ten noordwesten is hoger en verder naar links, hoe ver maakt niet uit. */
  | { type: 'windstreek'; ns: 'noord' | 'zuid'; ow: 'oost' | 'west'; van: string }
  /** In de buitenste helft van de rijen of kolommen, zonder de middelste. */
  | { type: 'helft'; kant: Windstreek }
  | { type: 'afstand'; as: 'rij' | 'kolom'; aantal: number; van: string }
  | { type: 'kenmerkInKamer'; kenmerk: string }
  | { type: 'kantInKamer'; kant: Kant };

export type AlgemeenFeit = { type: 'kamerLeeg'; kamer: string } | { type: 'eenOp'; soort: string };
export type Feit = PersoonsFeit | AlgemeenFeit;

export type Aanwijzing = { wie: string; feit: PersoonsFeit } | { wie: null; feit: AlgemeenFeit };

/** Wat de speler, de solver en de redeneerder mogen weten: dus zonder oplossing. */
export type Puzzel = {
  kaart: Kaart;
  spelers: readonly Speler[];
  slachtoffer: string;
  aanwijzingen: readonly Aanwijzing[];
};

export type Zaak = {
  id: string;
  seed: string;
  generatorVersie: number;
  kaart: string;
  locatie: string;
  n: number;
  niveau: Niveau;
  spelers: Speler[];
  slachtoffer: string;
  dader: string;
  wapen: string;
  aanwijzingen: Aanwijzing[];
  oplossing: Record<string, [number, number]>;
  /** Zwaarste benodigde redeneerstap (1-4) en aantal stappen. */
  zwaarte: number;
  stappen: number;
};
