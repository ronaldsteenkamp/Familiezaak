import type { Zaak } from '../engine/model.ts';
import { maakRng } from '../engine/rng.ts';
import type { Toon } from '../spel/spel.ts';
import { WAPENS } from '../scenes/voorwerpen.ts';
import type { Familielid } from '../family/model.ts';
import { hoofdletter, TELWOORD, type Namen } from './aanwijzingen.ts';
import { DECOR, FEEST, MILDE_VONDST, SLOT, TIJDEN, VONDST, VOORAF } from './vertelling.ts';

export type Verhaal = { titel: string; inleiding: string; motief: string; bekentenis: string; stempel: string; vraag: string; laatsteWoorden: string;
  /** Het hele verhaal, voor het beginscherm. */
  alineas: string[];
  /** Hoe laat het gebeurde en hoe het afliep, voor de onthulling. */
  tijd: string; afloop: string };
/** Zelf ingevulde teksten gaan voor de standaardteksten. */
export type Profielen = (id: string) => Partial<Pick<Familielid, 'motief' | 'bekentenis' | 'laatsteWoorden'>>;

const TITELS: Record<string, string> = {
  stokbrood: 'Het bevroren stokbrood', handdoek: 'De natte handdoek', kerststol: 'De keiharde kerststol', krant: 'De krant van vorige week',
  pannenkoekenpan: 'De pannenkoekenpan', tuinkabouter: 'De tuinkabouter', sjaal: 'De zelfgebreide sjaal', anekdote: 'De te lange anekdote',
  ukelele: 'De valse ukelele', cadeaupapier: 'De rol cadeaupapier', bitterbal: 'De bitterbal', anker: 'Het anker aan een touwtje',
  paraplu: 'De kapotte paraplu',
  badeend: 'De rubberen badeend',
  rookworst: 'De rookworst van een meter',
  fietspomp: 'De fietspomp',
  komkommer: 'De komkommer uit eigen kas',
  deegroller: 'De deegroller',
  wcrol: 'De wc-rol van vier lagen',
  pantoffel: 'De natgeregende pantoffel',
  vliegenmepper: 'De vliegenmepper',
  sierkussen: 'Het keiharde sierkussen',
  spelregels: 'Het spelregelboekje',
  beschuit: 'De rol beschuit',
  telefoonboek: 'Het telefoonboek uit 1994',
  haring: 'De zoute haring',
  selfiestick: 'De uitgeschoven selfiestick',
  hagelslag: 'Het familiepak hagelslag',
  tandenborstel: 'De elektrische tandenborstel',
  microfoon: 'De karaokemicrofoon',
  klomp: 'De linkerklomp',
  kaas: 'De halve Goudse kaas',
  wekker: 'De ouderwetse wekker',
  waterpistool: 'Het veel te grote waterpistool',
  bouwsteentje: 'Het verdwaalde bouwsteentje',
  ventilator: 'De tafelventilator',
};

// Neutrale standaardteksten: grappig over de situatie, nooit over de persoon.
const MOTIEVEN = [
  'De laatste plak kaas was op.',
  'De thermostaat stond op zeventien.',
  'De afwas stond er al sinds dinsdag.',
  'Iemand had verteld hoe de serie afliep.',
  'Er is vorig jaar valsgespeeld met kaarten.',
  'De parkeerplek voor de deur was weg.',
  'Er was halfvolle melk gekocht.',
  'De goede schaar was niet teruggelegd.',
  'De tuinstoelen waren geleend en nooit teruggebracht.',
  'Het ging over de gourmetset van de zolder.',
  'De oplader was zoek.',
  'Er was niet gebeld op een verjaardag.',
];
const BEKENTENISSEN = [
  'Ja, dat was ik.',
  'Oké, ik was het. Is er nog koffie?',
  'Ik dacht dat niemand het zag.',
  'Ik was het. Zeg het maar niet tegen de buren.',
  'Het liep uit de hand.',
  'Goed, ik was het. Ik ruim het zelf wel op.',
  'Ik had ook gewoon thuis kunnen blijven.',
  'Dat heb je knap gevonden. Ik ga maar eens.',
  'Klopt. Mag ik nu zitten?',
];

const MILD = [
  { titel: 'De laatste oliebol', wat: 'de laatste oliebol opat', gemist: 'had de laatste oliebol bewaard voor bij de koffie', motief: 'Er lag er nog één.' },
  { titel: 'De verdwenen afstandsbediening', wat: 'de afstandsbediening verstopte', gemist: 'wilde alleen even het journaal kijken', motief: 'Het was weer een kookprogramma.' },
  { titel: 'Het laatste stuk taart', wat: 'het laatste stuk taart pakte', gemist: 'had dat laatste stuk speciaal bewaard', motief: 'Er stond geen naam op.' },
  { titel: 'Het geheime wifi-wachtwoord', wat: 'het wifi-wachtwoord veranderde', gemist: 'zit al sinds het ontbijt zonder internet', motief: 'Niemand keek nog op van zijn telefoon.' },
  { titel: 'Het ontbrekende puzzelstukje', wat: 'het laatste puzzelstukje in een broekzak stak', gemist: 'puzzelde er drie weken aan', motief: 'Wie het laatste stukje heeft, mag hem afmaken.' },
];

function vertel(zaak: Pick<Zaak, 'seed' | 'slachtoffer' | 'n' | 'locatie'>, namen: Namen, feest: boolean, vondst: readonly [string, string] | undefined, vooraf: boolean) {
  // Een eigen reeks, zodat motief en bekentenis van oude zaken niet veranderen.
  const rng = maakRng(`vertelling|${zaak.seed}`);
  const huis = zaak.locatie === 'huisA' ? 'A' : zaak.locatie === 'huisB' ? 'B' : null;
  const tijd = rng.kies(TIJDEN);
  const [n, rest] = [TELWOORD[zaak.n]!, TELWOORD[zaak.n - 1]!];
  const vul = (t: string) => t.replace(/\{(\w+)\}/g, (_, k: string) => ({ S: namen.persoon(zaak.slachtoffer), n, N: hoofdletter(n), rest, Rest: hoofdletter(rest), tijd, bij: huis ? namen.kant(huis) : '' })[k]!);
  const decor = feest ? FEEST : rng.kies(DECOR[huis ? 'huis' : zaak.locatie] ?? DECOR.eigen!);
  const alineas = [decor, vooraf ? rng.kies(VOORAF) : '', vondst?.[0] ?? '', rng.kies(SLOT)].filter(Boolean).map((t) => hoofdletter(vul(t)));
  return { alineas, tijd, afloop: hoofdletter(vul(vondst?.[1] ?? '')) };
}

export function verhaal(zaak: Pick<Zaak, 'seed' | 'wapen' | 'slachtoffer' | 'dader' | 'n' | 'locatie'>, toon: Toon, namen: Namen, profiel: Profielen = () => ({}), feest = false): Verhaal {
  const rng = maakRng(`verhaal|${zaak.seed}`);
  const slachtoffer = hoofdletter(namen.persoon(zaak.slachtoffer));
  const { motief, bekentenis } = profiel(zaak.dader);
  if (toon === 'mild') {
    const m = rng.kies(MILD);
    return {
      ...vertel(zaak, namen, feest, MILDE_VONDST[m.titel], false),
      titel: m.titel,
      inleiding: `${slachtoffer} ${m.gemist}. Eén ander was op dat moment in dezelfde kamer.`,
      motief: m.motief,
      bekentenis: bekentenis || rng.kies(BEKENTENISSEN),
      laatsteWoorden: '',
      stempel: 'ZAAK GESLOTEN',
      vraag: `Wie was het die ${m.wat}?`,
    };
  }
  const wapen = WAPENS.find((w) => w.id === zaak.wapen)?.naam ?? zaak.wapen;
  return {
    ...vertel(zaak, namen, feest, VONDST[zaak.wapen], true),
    titel: TITELS[zaak.wapen] ?? 'Een onbekend voorwerp',
    inleiding: `${slachtoffer} is gevonden naast ${wapen}. Eén ander was op dat moment in dezelfde kamer.`,
    motief: motief || rng.kies(MOTIEVEN),
    bekentenis: bekentenis || rng.kies(BEKENTENISSEN),
    laatsteWoorden: profiel(zaak.slachtoffer).laatsteWoorden || '',
    stempel: 'ZAAK GESLOTEN',
    vraag: `Wie deed het, met ${wapen}?`,
  };
}
