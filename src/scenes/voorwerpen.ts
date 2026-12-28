export type VoorwerpSoort = {
  /** Teken op de kaart in kaarten.ts. */
  teken: string;
  naam: string;
  lidwoord: 'de' | 'het';
  /** Alleen bij begaanbare voorwerpen: "zat" + "op". */
  op?: { werkwoord: string; voorzetsel: string; bijzin?: string };
  /** Toegestane aantallen vakjes. */
  maten: readonly number[];
};

const op = (werkwoord: string, voorzetsel: string, bijzin?: string) => ({ werkwoord, voorzetsel, bijzin });

export const VOORWERPEN = {
  // Overal
  stoel: { teken: 's', naam: 'houten stoel', lidwoord: 'de', op: op('zat', 'op'), maten: [1] },
  bank: { teken: 'b', naam: 'bank', lidwoord: 'de', op: op('zat', 'op'), maten: [2] },
  bed: { teken: 'B', naam: 'bed', lidwoord: 'het', op: op('lag', 'in'), maten: [2] },
  kleed: { teken: 'k', naam: 'kleed', lidwoord: 'het', op: op('stond', 'op'), maten: [1, 2] },
  tafel: { teken: 't', naam: 'tafel', lidwoord: 'de', maten: [1] },
  plant: { teken: 'p', naam: 'plant', lidwoord: 'de', maten: [1] },
  kast: { teken: 'c', naam: 'kast', lidwoord: 'de', maten: [1] },
  hond: { teken: 'Q', naam: 'hond', lidwoord: 'de', maten: [1] },
  // Woonboot
  hangmat: { teken: 'h', naam: 'hangmat', lidwoord: 'de', op: op('lag', 'in'), maten: [2] },
  kapiteinsstoel: { teken: 'K', naam: 'kapiteinsstoel', lidwoord: 'de', op: op('zat', 'op'), maten: [1] },
  flamingo: { teken: 'f', naam: 'opblaasflamingo', lidwoord: 'de', op: op('dobberde', 'op'), maten: [1] },
  loopplank: { teken: 'l', naam: 'loopplank', lidwoord: 'de', op: op('stond', 'op'), maten: [1] },
  stuurwiel: { teken: 'w', naam: 'stuurwiel', lidwoord: 'het', maten: [1] },
  anker: { teken: 'a', naam: 'anker', lidwoord: 'het', maten: [1] },
  fluitketel: { teken: 'F', naam: 'fluitketel', lidwoord: 'de', maten: [1] },
  boeien: { teken: 'r', naam: 'stapel reddingsboeien', lidwoord: 'de', maten: [1] },
  zwaan: { teken: 'z', naam: 'boze zwaan', lidwoord: 'de', maten: [1] },
  viskrat: { teken: 'v', naam: 'viskrat', lidwoord: 'het', maten: [1] },
  // Huis van kant A
  luieStoel: { teken: 'L', naam: 'luie stoel', lidwoord: 'de', op: op('hing', 'in'), maten: [1] },
  yogamat: { teken: 'y', naam: 'yogamat', lidwoord: 'de', op: op('lag', 'op'), maten: [1] },
  trapje: { teken: 'T', naam: 'trapje', lidwoord: 'het', op: op('stond', 'op'), maten: [1] },
  massagestoel: { teken: 'm', naam: 'massagestoel', lidwoord: 'de', op: op('trilde', 'in'), maten: [1] },
  airfryer: { teken: 'A', naam: 'airfryer', lidwoord: 'de', maten: [1] },
  spelletjestoren: { teken: 'S', naam: 'wankele spelletjestoren', lidwoord: 'de', maten: [1] },
  wasmand: { teken: 'W', naam: 'wasmand vol losse sokken', lidwoord: 'de', maten: [1] },
  piano: { teken: 'P', naam: 'piano', lidwoord: 'de', maten: [1] },
  robotstofzuiger: { teken: 'R', naam: 'vastgelopen robotstofzuiger', lidwoord: 'de', maten: [1] },
  // Huis van kant B
  zitzak: { teken: 'Z', naam: 'zitzak', lidwoord: 'de', op: op('zakte weg', 'in', 'wegzakte'), maten: [1] },
  hometrainer: { teken: 'H', naam: 'hometrainer', lidwoord: 'de', op: op('zat', 'op'), maten: [1] },
  schommelstoel: { teken: 'C', naam: 'schommelstoel', lidwoord: 'de', op: op('wiegde', 'in'), maten: [1] },
  logeermatras: { teken: 'M', naam: 'logeermatras', lidwoord: 'het', op: op('lag', 'op'), maten: [2] },
  koffiezetapparaat: { teken: 'E', naam: 'koffiezetapparaat', lidwoord: 'het', maten: [1] },
  aquarium: { teken: 'q', naam: 'aquarium', lidwoord: 'het', maten: [1] },
  kapstok: { teken: 'j', naam: 'kapstok met te veel jassen', lidwoord: 'de', maten: [1] },
  platenspeler: { teken: 'd', naam: 'platenspeler', lidwoord: 'de', maten: [1] },
  puzzel: { teken: 'x', naam: 'half afgemaakte puzzel', lidwoord: 'de', maten: [1] },
  // Tuin
  tuinstoel: { teken: 'u', naam: 'tuinstoel', lidwoord: 'de', op: op('zat', 'op'), maten: [1] },
  trampoline: { teken: 'O', naam: 'trampoline', lidwoord: 'de', op: op('sprong', 'op'), maten: [1, 2] },
  opblaasbad: { teken: 'o', naam: 'opblaasbad', lidwoord: 'het', op: op('zat', 'in'), maten: [1] },
  picknickkleed: { teken: 'n', naam: 'picknickkleed', lidwoord: 'het', op: op('zat', 'op'), maten: [1, 2] },
  barbecue: { teken: 'g', naam: 'barbecue', lidwoord: 'de', maten: [1] },
  taart: { teken: 'G', naam: 'taart', lidwoord: 'de', maten: [1] },
  tuinkabouter: { teken: 'i', naam: 'tuinkabouter', lidwoord: 'de', maten: [1] },
  kratje: { teken: 'e', naam: 'kratje fris', lidwoord: 'het', maten: [1] },
  tentpaal: { teken: 'I', naam: 'partytent-paal', lidwoord: 'de', maten: [1] },
  cadeauberg: { teken: 'D', naam: 'cadeauberg', lidwoord: 'de', maten: [1] },
  // Apotheek
  balie: { teken: '1', naam: 'balie', lidwoord: 'de', maten: [2] },
  ladekast: { teken: '2', naam: 'ladekast', lidwoord: 'de', maten: [1] },
  recepturentafel: { teken: '3', naam: 'recepturentafel', lidwoord: 'de', maten: [1] },
  medicijnrobot: { teken: '4', naam: 'medicijnrobot', lidwoord: 'de', maten: [1] },
  wachtstoel: { teken: '5', naam: 'wachtstoel', lidwoord: 'de', op: op('zat', 'op'), maten: [1] },
  kruk: { teken: '6', naam: 'kruk', lidwoord: 'de', op: op('zat', 'op'), maten: [1] },
  personenweegschaal: { teken: '7', naam: 'weegschaal', lidwoord: 'de', op: op('stond', 'op'), maten: [1] },
  medicijnkoelkast: { teken: '8', naam: 'koelkast', lidwoord: 'de', maten: [1] },
  folderrek: { teken: '9', naam: 'folderrek', lidwoord: 'het', maten: [1] },
  dozen: { teken: '0', naam: 'stapel dozen', lidwoord: 'de', maten: [1] },
  rolladder: { teken: '=', naam: 'rolladder', lidwoord: 'de', op: op('stond', 'op'), maten: [1] },
  // Huisdieren staan op geen enkele tekening: ze nemen de plek van een ander voorwerp in (zie aankleding.ts)
  kat: { teken: 'J', naam: 'kat', lidwoord: 'de', maten: [1] },
  konijn: { teken: 'N', naam: 'konijn', lidwoord: 'het', maten: [1] },
  papegaai: { teken: 'U', naam: 'papegaai', lidwoord: 'de', maten: [1] },
  schildpad: { teken: 'V', naam: 'schildpad', lidwoord: 'de', maten: [1] },
} as const satisfies Record<string, VoorwerpSoort>;
export const HUISDIEREN = ['hond', 'kat', 'konijn', 'papegaai', 'schildpad'] as const;

export function voorwerpSoort(id: string): VoorwerpSoort {
  const v = (VOORWERPEN as Record<string, VoorwerpSoort>)[id];
  if (!v) throw new Error(`onbekend voorwerp: ${id}`);
  return v;
}

export type Wapen = { id: string; naam: string; /** Voorwerp waarmee dit wapen te verwarren is. */ lijktOp?: string };
export const WAPENS: readonly Wapen[] = [
  { id: 'stokbrood', naam: 'een bevroren stokbrood' },
  { id: 'handdoek', naam: 'een natte handdoek' },
  { id: 'kerststol', naam: 'een keiharde kerststol' },
  { id: 'krant', naam: 'een opgerolde krant van vorige week' },
  { id: 'pannenkoekenpan', naam: 'een gietijzeren pannenkoekenpan' },
  { id: 'tuinkabouter', naam: 'een tuinkabouter', lijktOp: 'tuinkabouter' },
  { id: 'sjaal', naam: 'een zelfgebreide sjaal' },
  { id: 'anekdote', naam: 'een veel te lange anekdote' },
  { id: 'ukelele', naam: 'een slecht gestemde ukelele' },
  { id: 'cadeaupapier', naam: 'een rol cadeaupapier' },
  { id: 'bitterbal', naam: 'een bitterbal van duizend graden' },
  { id: 'anker', naam: 'een anker aan een touwtje', lijktOp: 'anker' },
];
