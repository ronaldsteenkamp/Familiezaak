// Maakt zaken en controleert ze opnieuw vanaf het opgeslagen resultaat. Gebruik: node scripts/bewijs.ts 6 200
import { redeneer } from '../src/engine/deduce.ts';
import { maakZaak } from '../src/engine/generate.ts';
import type { Zaak } from '../src/engine/model.ts';
import { inKamerVanSlachtoffer, isOplossing } from '../src/engine/rules.ts';
import { zoekOplossingen } from '../src/engine/solver.ts';
import { DEMOFAMILIE } from '../src/family/demo.ts';
import { kiesWapen, verdeelRollen } from '../src/family/rolverdeling.ts';
import { KAARTEN } from '../src/scenes/kaarten.ts';
import { NIVEAU_VAN } from '../src/scenes/niveaus.ts';

const n = Number(process.argv[2]);
const totaal = Number(process.argv[3]);
const kaarten = KAARTEN.filter((k) => k.n === n);
const tijden: number[] = [];
const fouten: string[] = [];
const soorten: Record<string, number> = {};
const daders: Record<string, number> = {};
const zwaarte: Record<number, number> = {};
let stappen = 0;

for (let i = 0; i < totaal; i++) {
  const kaart = kaarten[i % kaarten.length]!;
  const seed = `bewijs-${i}`;
  const start = performance.now();
  const vers = maakZaak({ seed, kaart, niveau: NIVEAU_VAN[n]!, ...verdeelRollen(DEMOFAMILIE, n, i), wapen: kiesWapen(kaart, seed) });
  tijden.push(performance.now() - start);
  if (!vers) { fouten.push(`${seed}: niet gelukt`); continue; }
  const z = JSON.parse(JSON.stringify(vers)) as Zaak;
  const p = { kaart, spelers: z.spelers, slachtoffer: z.slachtoffer, aanwijzingen: z.aanwijzingen };
  const pos = z.spelers.map((s) => z.oplossing[s.id]![0] * n + z.oplossing[s.id]![1]);
  const eis = (ok: boolean, wat: string) => ok || fouten.push(`${seed} ${kaart.id}: ${wat}`);

  const gevonden = zoekOplossingen(p, 2, 50_000_000);
  eis(gevonden.length === 1 && gevonden[0]!.every((c, j) => c === pos[j]), `${gevonden.length} oplossingen`);
  const u = redeneer(p);
  eis(u.opgelost && u.over.every((o, j) => o[0] === pos[j]), 'niet zonder gokken op te lossen');
  eis(isOplossing(p, pos), 'oplossing klopt niet met de regels');
  eis([...inKamerVanSlachtoffer(p, pos)].sort().join() === [z.slachtoffer, z.dader].sort().join(), 'dader is niet alleen met het slachtoffer');
  for (const s of z.spelers) {
    const mijn = z.aanwijzingen.filter((a) => a.wie === s.id).length;
    eis(s.id === z.slachtoffer ? mijn === 0 : mijn === 1 || mijn === 2, `${mijn} feiten op een kaartje`);
  }
  eis(z.aanwijzingen.filter((a) => a.wie === null).length <= 2, 'te veel algemene aanwijzingen');
  for (const kant of ['A', 'B']) eis(z.spelers.filter((s) => s.kant === kant).length >= 2, `te weinig van kant ${kant}`);

  for (const a of z.aanwijzingen) soorten[a.feit.type] = (soorten[a.feit.type] ?? 0) + 1;
  daders[z.dader] = (daders[z.dader] ?? 0) + 1;
  zwaarte[z.zwaarte] = (zwaarte[z.zwaarte] ?? 0) + 1;
  stappen += z.stappen;
}
tijden.sort((a, b) => a - b);
const ms = (x: number) => `${Math.round(tijden[Math.min(tijden.length - 1, Math.floor(tijden.length * x))]!)} ms`;
console.log(
  `${n}x${n} (${NIVEAU_VAN[n]}): ${totaal - new Set(fouten.map((f) => f.split(' ')[0])).size}/${totaal} goed | tijd midden ${ms(0.5)}, 95% ${ms(0.95)}, langst ${ms(1)} | ` +
    `zwaarste stap ${JSON.stringify(zwaarte)}, gemiddeld ${Math.round(stappen / totaal)} stappen\n   soorten ${JSON.stringify(soorten)}\n   daders ${JSON.stringify(daders)}`,
);
if (fouten.length) { console.error(fouten.slice(0, 20).join('\n')); process.exit(1); }
