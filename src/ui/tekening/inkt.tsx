import { createContext, useContext } from 'react';
import { haal, omtrek, vlak, type Punten } from './penseel.ts';

/** Inkt van het bord en de meubels. */
export const INKT = '#2a2320';
/** Inkt van de gezichten: iets warmer. */
export const PEN = '#2b2430';

/** Op kleine maten vallen de dunste lijnen weg en worden de andere dikker. */
export const Klein = createContext(false);

export function V({ p, k, d = 2.7 }: { p: Punten; k: string; d?: number }) {
  const klein = useContext(Klein);
  return <><path d={vlak(p)} fill={k} />{d > 0 && <path d={omtrek(p, klein ? d * 1.2 : d * 0.75)} fill={PEN} fillRule="evenodd" />}</>;
}
export function L({ p, d = 2.6, k = PEN }: { p: Punten; d?: number; k?: string }) {
  const klein = useContext(Klein);
  return klein && d < 2 ? null : <path d={haal(p, klein ? d * 1.25 : d * 0.82)} fill={k} />;
}
export const spiegel = (p: Punten): Punten => p.map(([a, b]) => [100 - a, b]);
export const schuif = (p: Punten, x: number, y = 0): Punten => p.map(([a, b]) => [a + x, b + y]);
/** Maakt een vorm breder of smaller rond het midden. */
export const rek = (p: Punten, f: number): Punten => p.map(([a, b]) => [50 + (a - 50) * f, b]);
export const rond = (x: number, y: number, rx: number, ry: number, n = 10): Punten =>
  Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i * 2 * Math.PI) / n + 0.2), y + ry * Math.sin((i * 2 * Math.PI) / n)] as const);

const getal = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const meng = (a: string, b: string, t: number) => {
  const [x, y] = [getal(a), getal(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i]! - v) * t).toString(16).padStart(2, '0')).join('')}`;
};
export const licht = (h: string) => { const [r, g, b] = getal(h); return (r! * 3 + g! * 6 + b!) / 10; };
/** Schouders, dicht en met een open hals. */
export const ROMP: Punten = [[4, 112], [10, 95], [28, 87], [38, 84], [50, 86], [63, 84], [74, 87], [91, 95], [97, 112]];
export const OPEN: Punten = [[4, 112], [10, 95], [28, 87], [37, 84], [37, 84], [50, 96], [64, 84], [64, 84], [74, 87], [91, 95], [97, 112]];
export const CREME = '#f1e8d6';
