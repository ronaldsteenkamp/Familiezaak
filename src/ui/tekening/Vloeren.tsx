import type { ReactNode } from 'react';
import type { Kaart } from '../../engine/model.ts';
import type { VloerId } from '../../scenes/eigen.ts';

type Vloer = { kleur: string; patroon: ReactNode };
const lijnen = (d: string, kleur: string, dikte = 2.6) => <path d={d} stroke={kleur} strokeWidth={dikte} fill="none" strokeLinecap="round" />;

const V = {
  roze: { kleur: '#e7beb0', patroon: lijnen('M0 25H100M0 75H100M50 0V25M0 25V75M50 75V100', '#d7a595') },
  geel: { kleur: '#ebd08e', patroon: lijnen('M25 0V100M50 0V100M75 0V100M0 100V0', '#d7b670') },
  tegels: { kleur: '#efead9', patroon: <path d="M0 0H50V50H0ZM50 50H100V100H50Z" fill="#d3dbc3" /> },
  planken: { kleur: '#d3aa82', patroon: lijnen('M0 20H100M0 40H100M0 60H100M0 80H100M0 100H100M30 0V20M80 20V40M15 40V60M65 60V80M40 80V100', '#bc926b') },
  water: { kleur: '#7bb0bf', patroon: lijnen('M8 26q9-9 18 0t18 0M58 60q9-9 18 0t18 0M12 84q9-9 18 0', '#b8d6db', 3.4) },
  lila: { kleur: '#d3c4d4', patroon: lijnen('M0 0L50 50L100 0M0 50L50 100L100 50', '#baa8c0') },
  staal: { kleur: '#c9cccb', patroon: lijnen('M20 32L32 20M68 20L80 32M20 68L32 80M68 80L80 68', '#a2a8aa', 4) },
  visgraat: { kleur: '#e2c194', patroon: lijnen('M0 50L50 0L100 50M0 100L50 50L100 100M50 0V100', '#cba675') },
  blauw: { kleur: '#b8ccd4', patroon: <path d="M25 17l8 8l-8 8l-8-8ZM75 67l8 8l-8 8l-8-8Z" fill="#97b3bf" /> },
  baksteen: { kleur: '#daa88e', patroon: lijnen('M0 0H100M0 50H100M0 0V50M50 50V100', '#c38e74') },
  mozaiek: { kleur: '#e7ece7', patroon: lijnen('M0 25H100M0 50H100M0 75H100M25 0V100M50 0V100M75 0V100M0 0H100M0 0V100', '#b8cecb', 2.4) },
  stipjes: { kleur: '#eedfb3', patroon: <path d="M25 25h.1M75 75h.1M75 25h.1M25 75h.1" stroke="#d6c184" strokeWidth="10" strokeLinecap="round" /> },
  klinkers: { kleur: '#d5cdbf', patroon: lijnen('M0 33H100M0 66H100M0 100H100M33 0V33M83 0V33M10 33V66M60 33V66M33 66V100M83 66V100', '#b7ae9c') },
  gras: { kleur: '#b2c782', patroon: lijnen('M18 30l5-12l5 12M66 72l5-12l5 12M74 24l4-8M26 82l-4-8', '#91aa63', 3.4) },
  sneeuw: { kleur: '#f1f5f6', patroon: lijnen('M10 30q12-8 24 0M60 18q10-7 20 0M48 66q12-8 24 0M8 88q10-7 20 0', '#c5d6dd', 3.4) },
  tent: { kleur: '#f8f0e3', patroon: <path d="M0 0H25V100H0ZM50 0H75V100H50Z" fill="#e9c3b7" /> },
  aarde: { kleur: '#b59170', patroon: <><path d="M0 16H100M0 50H100M0 84H100" stroke="#987659" strokeWidth="9" /><path d="M20 12l5-8l5 8M70 46l5-8l5 8M34 80l5-8l5 8" stroke="#91aa63" strokeWidth="5" fill="none" strokeLinecap="round" /></> },
} satisfies Record<VloerId, Vloer>;

const PER_KAMER: Record<string, Record<string, keyof typeof V>> = {
  woonboot: { S: 'roze', U: 'geel', K: 'tegels', L: 'lila', M: 'staal', D: 'planken', W: 'water' },
  huisA: { W: 'visgraat', K: 'tegels', S: 'blauw', H: 'baksteen', B: 'mozaiek', T: 'stipjes' },
  huisB: { W: 'visgraat', K: 'mozaiek', S: 'roze', L: 'lila', H: 'baksteen' },
  apotheek: { W: 'tegels', L: 'mozaiek', V: 'stipjes', K: 'visgraat', S: 'lila', D: 'blauw', H: 'baksteen' },
  kasteel: { R: 'klinkers', T: 'roze', O: 'lila', K: 'staal', E: 'tegels', B: 'baksteen', G: 'water' },
  camping: { R: 'planken', W: 'mozaiek', C: 'geel', V: 'tent', K: 'aarde', S: 'gras', M: 'water' },
  museum: { E: 'tegels', S: 'visgraat', D: 'stipjes', W: 'blauw', P: 'staal', B: 'gras' },
  trein: { L: 'staal', R: 'geel', C: 'roze', S: 'blauw', B: 'planken', P: 'klinkers' },
  ruimtestation: { C: 'blauw', L: 'mozaiek', S: 'lila', K: 'aarde', F: 'stipjes', M: 'staal', A: 'tegels' },
  skihut: { G: 'visgraat', K: 'tegels', S: 'blauw', Z: 'planken', B: 'staal', T: 'klinkers', P: 'sneeuw' },
  circus: { T: 'tent', K: 'roze', S: 'planken', R: 'geel', V: 'klinkers' },
  boerderij: { W: 'tegels', O: 'roze', S: 'baksteen', H: 'planken', E: 'klinkers', D: 'gras' },
  uitleg: { K: 'tegels', T: 'klinkers' },
  tuin: { K: 'tegels', T: 'klinkers', G: 'gras', S: 'planken', P: 'tent', M: 'aarde' },
};

export const vloerVan = (id: VloerId): Vloer => V[id];
export function vloer(kaart: Kaart, kamer: number): Vloer {
  const eigen = kaart.kamers[kamer]!.vloer;
  if (eigen) return V[eigen as VloerId];
  const namen = Object.keys(V) as (keyof typeof V)[];
  return V[PER_KAMER[kaart.locatie]?.[kaart.kamers[kamer]!.id] ?? namen[kamer % namen.length]!];
}
