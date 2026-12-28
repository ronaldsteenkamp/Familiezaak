// Schrijft voorbeeldzaken als tekst naar voorbeelden/voorbeeldzaken.md
import { writeFileSync } from 'node:fs';
import { redeneer } from '../src/engine/deduce.ts';
import { maakZaak } from '../src/engine/generate.ts';
import { DEMOFAMILIE } from '../src/family/demo.ts';
import { kiesWapen, verdeelRollen } from '../src/family/rolverdeling.ts';
import { LOCATIES, zoekKaart, type LocatieId } from '../src/scenes/kaarten.ts';
import { NIVEAU_VAN } from '../src/scenes/niveaus.ts';
import { voorwerpSoort, WAPENS } from '../src/scenes/voorwerpen.ts';
import { hoofdletter, SLACHTOFFERZIN, zin, type Namen } from '../src/text/aanwijzingen.ts';

const lid = (id: string) => [...DEMOFAMILIE.leden, ...DEMOFAMILIE.gasten].find((l) => l.id === id)!;
const namen: Namen = { persoon: (id) => lid(id).naam, kant: (k) => DEMOFAMILIE.kanten[k] };
const keuze: [LocatieId, number][] = [
  ['woonboot', 5], ['tuin', 5], ['huisA', 6], ['huisB', 6], ['woonboot', 6], ['tuin', 7], ['huisA', 7], ['huisB', 8], ['woonboot', 10], ['tuin', 10], ['apotheek', 5], ['apotheek', 7],
];
const uit = ['# Voorbeeldzaken', '', 'De hoofdletter in elk vakje is de kamer. Een ■ betekent dat je er niet kunt staan. De oplossing staat ingeklapt onder elke zaak.', ''];

keuze.forEach(([locatie, n], i) => {
  const kaart = zoekKaart(locatie, n);
  const seed = `voorbeeld-${i}`;
  const z = maakZaak({ seed, kaart, niveau: NIVEAU_VAN[n]!, ...verdeelRollen(DEMOFAMILIE, n, i), wapen: kiesWapen(kaart, seed) })!;
  const vet = (s: string) => s.replaceAll('*', '**');
  const tekst = (c: number) => {
    const v = kaart.voorwerpen[kaart.voorwerpOp[c]!];
    if (!v) return '';
    const naam = voorwerpSoort(v.soort).naam.replace(/ (vol|met) .*/, '').split(' ').at(-1)!;
    return `${v.begaanbaar ? ' ' : '■'}${naam.length > 9 ? naam.slice(0, 8) + '.' : naam}`;
  };
  uit.push(`## ${i + 1}. ${LOCATIES[locatie].naam}, ${n}×${n}, ${z.niveau}`, '');
  uit.push(`Slachtoffer: **${lid(z.slachtoffer).naam}**, gevonden naast ${WAPENS.find((w) => w.id === z.wapen)!.naam}.`, '');
  uit.push('```text', '     ' + Array.from({ length: n }, (_, k) => `${k + 1}`.padEnd(12)).join('').trimEnd());
  for (let r = 0; r < n; r++)
    uit.push(`${`${r + 1}`.padStart(2)}   ` + Array.from({ length: n }, (_, k) => `${kaart.kamers[kaart.kamerVan[r * n + k]!]!.id}${tekst(r * n + k)}`.padEnd(12)).join('').trimEnd());
  uit.push('```', '', kaart.kamers.map((k) => `${k.id} = ${k.naam}`).join(', ') + '.', '');
  const plek = (soort: string) => kaart.openingen.filter((o) => o.soort === soort)
    .map((o) => (o.as === 'h' ? (o.r === 0 || o.r === n ? `${o.r === 0 ? 'boven' : 'onder'} rij ${o.r || 1} kolom ${o.k + 1}` : `tussen rij ${o.r} en ${o.r + 1} in kolom ${o.k + 1}`)
      : o.k === 0 || o.k === n ? `${o.k === 0 ? 'links' : 'rechts'} van rij ${o.r + 1}` : `tussen kolom ${o.k} en ${o.k + 1} in rij ${o.r + 1}`)).join('; ');
  uit.push(...(['deur', 'hekje', 'raam'] as const).filter(plek).map((s) => `${hoofdletter({ deur: 'deuren', hekje: 'hekjes', raam: 'ramen' }[s])}: ${plek(s)}.  `), '');
  for (const s of [...z.spelers].sort((a, b) => Number(a.id === z.slachtoffer) - Number(b.id === z.slachtoffer))) {
    const feiten = z.aanwijzingen.filter((a) => a.wie === s.id).map((a) => vet(zin(kaart, a.feit, namen)));
    const over = [s.kant ? DEMOFAMILIE.kanten[s.kant].replace('de familie ', '') : 'gast', ...s.kenmerken].join(', ');
    uit.push(`- **${hoofdletter(lid(s.id).naam)}** (${over}): ${s.id === z.slachtoffer ? vet(SLACHTOFFERZIN) : feiten.join(' ')}`);
  }
  for (const a of z.aanwijzingen) if (a.wie === null) uit.push(`- *Algemeen:* ${vet(zin(kaart, a.feit, namen))}`);
  const u = redeneer({ kaart, spelers: z.spelers, slachtoffer: z.slachtoffer, aanwijzingen: z.aanwijzingen });
  uit.push('', '<details><summary>Oplossing</summary>', '',
    `Dader: **${lid(z.dader).naam}**. ${Object.entries(z.oplossing).map(([id, [r, k]]) => `${hoofdletter(lid(id).naam)} rij ${r + 1} kolom ${k + 1}`).join(', ')}.`, '',
    `Volgorde van plaatsen: ${u.stappen.filter((s) => s.geplaatst).map((s) => lid(z.spelers[s.wie[0]!]!.id).naam).join(', ')}.`, '', '</details>', '');
});
writeFileSync('voorbeelden/voorbeeldzaken.md', uit.join('\n'));
