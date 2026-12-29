import type { ReactNode } from 'react';
import { CREME, L, meng, PEN, rond, spiegel, V } from './inkt.tsx';
import { vlak, type Punten } from './penseel.ts';

const Paar = ({ p, k, d }: { p: Punten; k: string; d?: number }) => <><V k={k} d={d} p={p} /><V k={k} d={d} p={spiegel(p)} /></>;
const Bloem = ({ x, y, k, r = 3 }: { x: number; y: number; k: string; r?: number }) => <>{[0, 1, 2, 3, 4].map((i) => <V key={i} d={1.2} k={k} p={rond(x + r * 1.25 * Math.cos(i * 1.257 - 1.57), y + r * 1.25 * Math.sin(i * 1.257 - 1.57), r, r, 7)} />)}<circle cx={x} cy={y} r={r * 0.7} fill="#f0cf5a" /></>;
const BEUGEL: Punten = [[25, 38], [28, 22], [38, 12], [50, 9.5], [62, 12], [72, 22], [75, 38]];

/** Versiering in het haar: geen hoofddeksel, dus het haar blijft te zien. Onder een hoed valt het weg. */
export const VERSIERING = {
  strik: (k: string) => <><V k={k} p={[[68, 16], [56, 7], [52, 14], [56, 24]]} /><V k={k} p={[[68, 16], [80, 8], [84, 16], [79, 26]]} /><V k={meng(k, '#000000', 0.15)} d={2} p={rond(68, 16, 4, 4.5, 8)} /></>,
  haarband: (k: string) => <><L d={8} p={BEUGEL} /><L d={5} k={k} p={BEUGEL} /></>,
  zweetband: (k: string) => <><V k={k} d={2.2} p={[[25, 31], [25, 31], [50, 27], [75, 31], [75, 31], [75, 39], [75, 39], [50, 35], [25, 39], [25, 39]]} /><L d={1.8} k="#f7f5ee" p={[[26, 35], [50, 31], [74, 35]]} /></>,
  speldje: (k: string) => <><V k={k} d={1.8} p={[[62, 25], [66, 21], [77, 31], [74, 35]]} /><circle cx="67" cy="25" r="1.2" fill="#fff" /><circle cx="73" cy="31" r="1.2" fill="#fff" /></>,
  bloem: (k: string) => <Bloem x={72} y={27} k={k} r={4.4} />,
  bloemenkrans: (k: string) => <><L d={4} k="#6f9d62" p={[[25, 33], [36, 25], [50, 22], [64, 25], [75, 33]]} />{[[26, 31], [37, 24.5], [50, 22], [63, 24.5], [74, 31]].map(([x, y], i) => <Bloem key={x} x={x!} y={y!} k={i % 2 ? CREME : k} />)}</>,
  tiara: (k: string) => <><V k={k} d={2} p={[[29, 28], [29, 28], [34, 16], [40, 20], [44, 10], [50, 4], [56, 10], [60, 20], [66, 16], [71, 28], [71, 28], [60, 23], [50, 21.5], [40, 23]]} /><V k="#7db3c8" d={1.4} p={[[50, 9], [53, 14], [50, 19], [47, 14]]} /></>,
  kattenoren: (k: string) => <><L d={4} k={k} p={BEUGEL} /><Paar k={k} p={[[26, 24], [26, 24], [23, 2], [23, 2], [42, 13], [42, 13]]} /><Paar k="#d79a96" d={0} p={[[28.5, 18], [28.5, 18], [26.5, 8], [26.5, 8], [36, 13], [36, 13]]} /></>,
  konijnenoren: (k: string) => <><L d={4} k={k} p={BEUGEL} /><Paar k={k} p={[[34, 17], [26, 5], [24, -7], [32, -10], [39, -2], [43, 13]]} /><Paar k="#d79a96" d={0} p={[[35, 11], [30, 3], [29, -5], [33, -5], [37, 3]]} /></>,
  muizenoren: (k: string) => <><L d={4} k={k} p={BEUGEL} /><Paar k={k} p={rond(26, 12, 12, 11.5, 10)} /><Paar k={meng(k, '#ffffff', 0.35)} d={1.2} p={rond(26, 12, 6.5, 6.5, 9)} /></>,
  duivelshoorns: (k: string) => <Paar k={k} p={[[30, 25], [21, 16], [24, 0], [24, 0], [31, 9], [41, 15]]} />,
  gewei: (k: string) => <Paar k={k} d={2} p={[[37, 17], [27, 10], [14, 12], [14, 9], [23, 6], [14, -1], [17, -3], [27, 4], [26, -8], [30, -8], [33, 5], [42, 14]]} />,
  aureool: (k: string) => <><path d={`${vlak(rond(50, 3, 23, 6, 12))}${vlak(rond(50, 3, 17, 3, 12))}`} fill={k} fillRule="evenodd" stroke={PEN} strokeWidth="1.6" /></>,
  antennes: (k: string) => <>{[-1, 1].map((s) => <g key={s}><L d={2.2} p={[[50 + s * 9, 20], [50 + s * 14, 13], [50 + s * 21, 10]]} /><V k={k} d={1.8} p={rond(50 + s * 23, 10, 4.6, 4.6, 8)} /></g>)}</>,
  oorwarmers: (k: string) => <><L d={6} p={BEUGEL} /><L d={3.4} k={meng(k, '#000000', 0.2)} p={BEUGEL} /><Paar k={k} p={rond(22, 49, 8.5, 11, 10)} /></>,
  zonnebril: () => <><L d={2.6} p={[[42, 23], [50, 21], [58, 23]]} /><Paar k="#3a3644" d={2.2} p={[[25, 21], [35, 18], [45, 21], [44, 29], [35, 32], [27, 29]]} /><L d={1.6} k="#8b93a0" p={[[30, 23], [34, 21.5]]} /><L d={1.6} k="#8b93a0" p={[[60, 23], [64, 21.5]]} /></>,
  veer: (k: string) => <><V k="#a9784f" d={2} p={[[25, 32], [25, 32], [50, 28], [75, 32], [75, 32], [75, 37], [75, 37], [50, 33], [25, 37], [25, 37]]} /><V k={k} d={2} p={[[68, 31], [64, 14], [72, -3], [72, -3], [80, 12], [76, 30]]} /><L d={1.4} p={[[71, 31], [72, 14], [72, 1]]} /></>,
} satisfies Record<string, (k: string) => ReactNode>;

/** Iets op of voor het gezicht. Telt niet als bril of baard. */
export const EXTRAS = {
  ooglapje: () => <><L d={2.2} p={[[26, 38], [50, 42], [76, 58]]} /><V k={PEN} d={0} p={[[53, 44], [61, 42], [69, 45], [68, 54], [61, 59], [54, 54]]} /></>,
  monocle: () => <><path d={vlak(rond(61, 50.3, 9, 9))} fill="#fff" opacity="0.3" /><circle cx="61" cy="50.3" r="9" fill="none" stroke="#c9943a" strokeWidth="2.6" /><L d={1.4} k="#c9943a" p={[[69, 54], [75, 66], [72, 82], [66, 92]]} /></>,
  clownsneus: () => <><V k="#cf3f33" p={rond(51, 60, 7, 6.6, 10)} /><circle cx="53.5" cy="57.5" r="1.6" fill="#fff" opacity="0.8" /></>,
  heldenmasker: () => <Masker />,
  snorharen: () => <><V k="#c26a72" d={1.4} p={[[46.5, 58], [55.5, 58], [51, 63]]} />{[-1, 1].map((s) => [0, 1, 2].map((i) => <L key={`${s}${i}`} d={1.5} p={[[51 + s * 13, 62 + i * 2.6], [51 + s * 28, 58.5 + i * 4.4]]} />))}</>,
  pleister: () => <g transform="translate(65 62) rotate(-32) scale(0.68 0.8) translate(-65 -62)"><V k="#e8c79c" d={1.7} p={[[57, 59.5], [57, 59.5], [73, 59.5], [73, 59.5], [73, 65], [73, 65], [57, 65], [57, 65]]} /><path d="M62.5 60H67.500V64.500H62.500Z" fill="#cfa87a" /></g>,
  moedervlek: () => <circle cx="61.5" cy="66" r="1.5" fill={PEN} />,
  litteken: () => <><L d={1.9} k="#a8483f" p={[[66, 55], [69, 61], [68, 68]]} /><L d={1.4} k="#a8483f" p={[[65, 59], [71, 58]]} /><L d={1.4} k="#a8483f" p={[[66, 63.5], [72, 63]]} /></>,
  strepen: () => <>{[[31, 45], [57, 71]].map(([a, b]) => <g key={a}><L d={2.8} k="#b9503f" p={[[a!, 59], [b!, 58.5]]} /><L d={2.8} k="#f7f5ee" p={[[a! + 1, 62.5], [b! - 1, 62]]} /></g>)}</>,
  sterren: () => <>{[[35, 59, 3.6], [41, 63.5, 2.4], [67, 58.5, 3.6], [62, 63, 2.4]].map(([x, y, r]) => <path key={x} d={vlak(Array.from({ length: 10 }, (_, i) => { const h = (i * Math.PI) / 5 - 1.57; const s = i % 2 ? r! * 0.42 : r!; return [x! + Math.cos(h) * s, y! + Math.sin(h) * s] as const; }).flatMap((q) => [q, q]))} fill="#e3b32f" />)}</>,
  tijger: () => <>{[-1, 1].map((s) => [0, 1, 2].map((i) => <V key={`${s}${i}`} d={0} k="#c9682c" p={[[50 + s * 25, 54 + i * 6], [50 + s * 25, 57 + i * 6], [50 + s * (12 + i * 2), 58 + i * 5]]} />))}<V d={0} k="#c9682c" p={[[46, 29], [54, 29], [50, 41]]} /><V k={PEN} d={0} p={[[46.5, 58.5], [55.5, 58.5], [51, 63]]} /></>,
  mondkapje: () => <><L d={1.4} p={[[33, 62], [25, 52]]} /><L d={1.4} p={[[69, 61], [77, 51]]} /><V k="#a9cbd6" p={[[32, 61], [32, 61], [51, 58], [70, 60], [70, 60], [67, 74], [51, 80], [35, 75]]} /><L d={1.3} p={[[34, 66], [51, 64.5], [69, 65.5]]} /><L d={1.3} p={[[35, 71], [51, 70.5], [67, 71]]} /></>,
  vampiertanden: () => <>{[[45.5, 72], [54.5, 71.5]].map(([x, y]) => <V key={x} k="#fffaf0" d={1.3} p={[[x!, y!], [x!, y!], [x! + 4, y!], [x! + 4, y!], [x! + 2, y! + 6], [x! + 2, y! + 6]]} />)}</>,
  pijp: () => <><L d={3.4} k="#6d4b33" p={[[57, 71], [66, 75], [73, 74]]} /><V k="#6d4b33" d={2} p={[[70, 66], [70, 66], [80, 65], [80, 65], [79, 75], [73, 77]]} /><L d={1.6} k="#8b93a0" p={[[75, 62], [73, 57], [77, 53], [75, 47]]} /></>,
  lolly: () => <><L d={2.2} k="#f7f5ee" p={[[56, 72], [70, 76]]} /><V k="#cf5a78" d={2.2} p={rond(76, 77, 7, 7, 10)} /><L d={1.8} k="#fbe3ea" p={[[76, 77], [79, 75], [77, 72.5], [72, 74.5], [73, 80], [79, 81]]} /></>,
  roos: () => <><L d={2.2} k="#5f8a5a" p={[[38, 75], [51, 73], [66, 75]]} /><V k="#5f8a5a" d={1.4} p={[[42, 74], [46, 79], [38, 79]]} /><V k="#b9303f" d={2} p={rond(71, 74, 6.4, 6, 9)} /><L d={1.4} p={[[71, 74], [73, 72], [70, 70.5], [67.5, 74], [71, 77]]} /></>,
  snorkel: () => <><L d={7} p={[[60, 75], [80, 74], [86, 58], [86, 18]]} /><L d={4.4} k="#d98441" p={[[60, 75], [80, 74], [86, 58], [86, 18]]} /><V k={PEN} d={0} p={rond(56, 74.5, 5, 3.4, 8)} /></>,
} satisfies Record<string, () => ReactNode>;
/** Met gaten voor de ogen. */
const Masker = () => <path d={vlak([[24, 45], [36, 40], [50, 44], [64, 39.5], [76, 44], [73, 56], [62, 60], [51, 54], [40, 61], [28, 57]]) + vlak(rond(40, 51, 6.6, 5.8, 9)) + vlak(rond(61, 50.2, 6.6, 5.8, 9))} fill={PEN} fillRule="evenodd" />;
export type Versiering = keyof typeof VERSIERING;
export type Extra = keyof typeof EXTRAS;

/** Hoe ver deze versiering links en rechts van het midden komt. Op een smal hoofd schuift hij naar binnen, zodat hij op de wang blijft. */
const WANG: Partial<Record<Extra, number>> = { pleister: 20.5, litteken: 22.5, strepen: 21.5, sterren: 21 };
export function wangplek(extra: Extra, hoofd: readonly (readonly [number, number])[]): string | undefined {
  const uit = WANG[extra];
  if (!uit) return undefined;
  // De smalste kant van het hoofd op de hoogte van de wang. De pleister zit schuin, met zijn buitenkant hoog.
  const ruimte = Math.min(...(extra === 'pleister' ? [58, 61] : [56, 62, 68]).flatMap((y) => {
    const x = hoofd.flatMap((a, i) => {
      const b = hoofd[(i + 1) % hoofd.length]!;
      return (a[1] <= y) === (b[1] <= y) ? [] : [a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])];
    });
    return [Math.max(...x) - 50, 50 - Math.min(...x)];
  })) - 1.5;
  if (ruimte >= uit) return undefined;
  // Een pleister of litteken schuift op, versiering op beide wangen wordt smaller.
  return extra === 'pleister' || extra === 'litteken' ? `translate(${(ruimte - uit).toFixed(1)} 0)` : `translate(50 0) scale(${(ruimte / uit).toFixed(3)} 1) translate(-50 0)`;
}
