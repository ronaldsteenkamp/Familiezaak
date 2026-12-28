import { maakOpstelling, maakZaak } from '../engine/generate.ts';
import type { Kaart } from '../engine/model.ts';
import { isBegaanbaar } from '../engine/rules.ts';
import { maakRng } from '../engine/rng.ts';
import { DEMOFAMILIE } from '../family/demo.ts';
import { verdeelRollen } from '../family/rolverdeling.ts';
import { NIVEAU_VAN } from './niveaus.ts';

export type Keuring = {
  /** Hoeveel proefzaken zijn gemaakt, en hoeveel daarvan lukten. */
  totaal: number;
  gelukt: number;
  /** Zoveel verschillende oplossingen zaten erbij. */
  verschillend: number;
  /** Deel van de willekeurige opstellingen waarin een kamer met precies twee mensen voorkomt. */
  tweetal: number;
};
export const PROEVEN = 24;
/** Op de helft van de pogingen mislukken is nog niet erg: bij het spelen probeert de app het vaker. */
export const isGoed = (k: Keuring) => k.totaal >= 6 && k.gelukt >= k.totaal * 0.75 && k.verschillend >= k.gelukt * 0.75;

/** Maakt echte proefzaken op deze kaart. `door` mag stoppen, bijvoorbeeld omdat het te lang duurt. */
export function keur(kaart: Kaart, door: (gedaan: number) => boolean = () => true): Keuring {
  const { n } = kaart;
  const rollen = verdeelRollen(DEMOFAMILIE, n, 0);
  const rng = maakRng(`keuring|${kaart.id}`);
  let tweetal = 0;
  for (let i = 0; i < 100; i++) if (maakOpstelling({ kaart, spelers: rollen.spelers, slachtoffer: rollen.slachtoffer }, rollen.dader, rng)) tweetal++;
  const uit: Keuring = { totaal: 0, gelukt: 0, verschillend: 0, tweetal: tweetal / 100 };
  if (!tweetal) return { ...uit, totaal: PROEVEN };
  const gezien = new Set<string>();
  while (uit.totaal < PROEVEN && door(uit.totaal)) {
    const zaak = maakZaak({ seed: `keuring-${uit.totaal}`, kaart, niveau: NIVEAU_VAN[n]!, ...verdeelRollen(DEMOFAMILIE, n, uit.totaal), wapen: 'handdoek' });
    uit.totaal++;
    if (!zaak) continue;
    uit.gelukt++;
    gezien.add(Object.values(zaak.oplossing).map((p) => p.join()).sort().join('|'));
  }
  return { ...uit, verschillend: gezien.size };
}

/** Legt in gewone taal uit wat er anders moet, het belangrijkste eerst. */
export function advies(kaart: Kaart, u: Keuring): string[] {
  const { n } = kaart;
  const uit: string[] = [];
  const maten = kaart.kamers.map((x, i) => ({ naam: x.naam, vakjes: kaart.kamerVan.filter((y) => y === i).length })).sort((a, b) => b.vakjes - a.vakjes);
  const grootste = maten[0]!;
  const vrij = kaart.kamerVan.filter((_, c) => isBegaanbaar(kaart, c)).length;
  const dingen = kaart.voorwerpen.length;
  const genoeg = n >= 10 ? 12 : 6;
  if (u.tweetal < 0.35) uit.push('De dader moet alleen zijn met het slachtoffer. In dit huis zijn er bijna nooit precies twee mensen in een kamer. Maak de kamers meer even groot, of teken er een kamer bij.');
  if (grootste.vakjes > n * n * 0.45) uit.push(`“${grootste.naam}” beslaat ${grootste.vakjes} van de ${n * n} vakjes. Verdeel die ruimte in twee kamers, dan zeggen aanwijzingen over een kamer meer.`);
  if (dingen < genoeg) uit.push(`Er ${dingen === 1 ? 'staat 1 voorwerp' : `staan ${dingen} voorwerpen`}. Zet er minstens ${genoeg} neer, dan zijn er meer verschillende aanwijzingen mogelijk.`);
  if (vrij < n * n * 0.55) uit.push('Op veel vakjes kan niemand staan. Haal wat grote spullen weg of kies spullen waar iemand op kan, zoals een stoel of een kleed.');
  if (!kaart.openingen.length) uit.push('Er zijn nog geen deuren en ramen. Ook daar gaan aanwijzingen over.');
  if (u.gelukt && u.verschillend < u.gelukt * 0.75) uit.push('De zaken lijken te veel op elkaar. Maak meer vakjes vrij, zodat mensen op meer plekken kunnen staan.');
  if (!uit.length) uit.push('Er zijn te weinig aanwijzingen die iets uitsluiten. Zet meer verschillende spullen neer, verdeeld over de kamers.');
  return uit;
}
/** Tips die niet nodig zijn, maar de zaken wel leuker maken. */
export function tips(kaart: Kaart): string[] {
  const uit: string[] = [];
  const per = new Map<string, number>();
  for (const v of kaart.voorwerpen) per.set(v.soort, (per.get(v.soort) ?? 0) + 1);
  if ([...per.values()].filter((x) => x > 1).length < 2) uit.push('Zet van twee soorten voorwerpen er meer dan één neer. Anders verraadt één aanwijzing meteen de plek.');
  if (!kaart.openingen.some((o) => o.soort === 'raam') || !kaart.openingen.some((o) => o.soort !== 'raam')) uit.push('Met deuren én ramen krijg je meer soorten aanwijzingen.');
  return uit;
}
