// Maakt src/data/reserve.json: per kaart twee zaken met rollen in plaats van personen.
import { mkdirSync, writeFileSync } from 'node:fs';
import { maakZaak } from '../src/engine/generate.ts';
import { KAARTEN } from '../src/scenes/kaarten.ts';
import { moetTeWater } from '../src/family/rolverdeling.ts';
import { NIVEAU_VAN } from '../src/scenes/niveaus.ts';

const zaken = KAARTEN.flatMap((kaart) =>
  [0, 1].map((i) => {
    const spelers = Array.from({ length: kaart.n }, (_, r) => ({ id: `rol${r}`, kant: null, kenmerken: [] }));
    const zaak = maakZaak({ seed: `reserve${i}`, kaart, niveau: NIVEAU_VAN[kaart.n]!, spelers, slachtoffer: 'rol0', dader: 'rol1', duiker: moetTeWater(kaart) ? 'rol2' : undefined, wapen: 'handdoek' });
    if (!zaak) throw new Error(`geen reserve voor ${kaart.id}`);
    return zaak;
  }),
);
mkdirSync('src/data', { recursive: true });
writeFileSync('src/data/reserve.json', `[\n${zaken.map((z) => JSON.stringify(z)).join(',\n')}\n]\n`);
console.log(`${zaken.length} reservezaken`);
