/** Punten waar een vloeiende lijn doorheen loopt. Hetzelfde punt twee keer geeft een scherpe hoek. */
export type Punten = readonly (readonly [number, number])[];
type P = [number, number];

function monsters(p: Punten, dicht: boolean): P[] {
  const uit: P[] = [];
  const n = p.length;
  const pak = (i: number) => (dicht ? p[(i + n) % n]! : p[Math.max(0, Math.min(n - 1, i))]!);
  for (let i = 0; i < (dicht ? n : n - 1); i++) {
    const [a, b, c, d] = [pak(i - 1), pak(i), pak(i + 1), pak(i + 2)];
    // Dubbel punt: een hoek, geen stukje lijn.
    if (b[0] === c[0] && b[1] === c[1]) continue;
    for (let s = 0; s < 8; s++) {
      const t = s / 8;
      const as = (k: 0 | 1) =>
        0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      uit.push([as(0), as(1)]);
    }
  }
  if (!dicht) uit.push([...p[n - 1]!] as P);
  return uit.filter((q, i) => !i || Math.hypot(q[0] - uit[i - 1]![0], q[1] - uit[i - 1]![1]) > 0.05);
}
const pad = (p: P[]) => p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('');

/** Gevuld vlak zonder rand. */
export const vlak = (p: Punten) => `${pad(monsters(p, true))}Z`;

function rand(q: P[], breed: (i: number, nx: number, ny: number) => number, dicht: boolean): [P[], P[]] {
  const n = q.length;
  const links: P[] = [];
  const rechts: P[] = [];
  q.forEach((m, i) => {
    const a = q[dicht ? (i - 1 + n) % n : Math.max(0, i - 1)]!;
    const b = q[dicht ? (i + 1) % n : Math.min(n - 1, i + 1)]!;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l;
    const ny = (b[0] - a[0]) / l;
    const w = breed(i, nx, ny) / 2;
    links.push([m[0] + nx * w, m[1] + ny * w]);
    rechts.push([m[0] - nx * w, m[1] - ny * w]);
  });
  return [links, rechts];
}

/** Omtrek van een vlak: dun linksboven waar het licht valt, dik rechtsonder. */
export function omtrek(p: Punten, dikte: number): string {
  const q = monsters(p, true);
  // Draairichting, zodat de normaal altijd naar buiten wijst.
  const opp = q.reduce((s, a, i) => { const b = q[(i + 1) % q.length]!; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  const kant = opp > 0 ? -1 : 1;
  const [l, r] = rand(q, (_, nx, ny) => dikte * (0.85 + 0.5 * kant * (nx * 0.55 + ny * 0.83)), true);
  return `${pad(l)}Z${pad(r.reverse())}Z`;
}

/** Losse haal die aan de uiteinden dun uitloopt. */
export function haal(p: Punten, dikte: number): string {
  const q = monsters(p, false);
  const [l, r] = rand(q, (i) => dikte * (0.3 + 0.7 * Math.sin((Math.PI * (i + 0.6)) / (q.length + 0.2)) ** 0.7), false);
  return `${pad([...l, ...r.reverse()])}Z`;
}
