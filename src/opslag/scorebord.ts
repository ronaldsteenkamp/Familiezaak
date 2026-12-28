import { useSyncExternalStore } from 'react';
import { datumVan } from '../spel/datum.ts';
import { PUNTEN, type Uitslag } from '../spel/punten.ts';
import type { Spel } from '../spel/spel.ts';
import type { Score } from '../spel/stand.ts';
import type { Pakket } from './opslag.ts';

/** Je eigen score van een dag. `wacht` tot de server hem heeft bevestigd. */
export type EigenScore = Uitslag & { zaak: string; status: 'wacht' | 'binnen' | 'geweigerd' };
export type Stand = { vandaag: string; scores: Score[]; verborgen: number };
export type Bordstaat = {
  /** Wie er op dit toestel speelt: een nummer uit het familiepakket. */
  speler: string;
  sleutel: { code: string; waarde: string } | null;
  beheer: string;
  eigen: Record<string, EigenScore>;
  stand: Stand | null;
};
const LEEG: Bordstaat = { speler: '', sleutel: null, beheer: '', eigen: {}, stand: null };
const PLEK = 'familiezaak.scorebord';

let staat: Bordstaat = LEEG;
try { staat = { ...LEEG, ...JSON.parse(localStorage.getItem(PLEK) ?? '{}') }; } catch { /* begin leeg */ }
const luisteraars = new Set<() => void>();
export const bordstaat = () => staat;
export function zetBord(d: Partial<Bordstaat>) {
  staat = { ...staat, ...d };
  try { localStorage.setItem(PLEK, JSON.stringify(staat)); } catch { /* dan alleen tot je de app sluit */ }
  luisteraars.forEach((f) => f());
}
export const useBord = () => useSyncExternalStore((f) => { luisteraars.add(f); return () => luisteraars.delete(f); }, bordstaat);
export function wisBord() {
  zetBord(LEEG);
  try { localStorage.removeItem(PLEK); } catch { /* niets bewaard */ }
}

/** Een sleutel die wel uit de familiecode volgt, maar waarmee je het familiepakket niet kunt openen. */
export async function toegangssleutel(code: string): Promise<string> {
  const t = new TextEncoder();
  const basis = await crypto.subtle.importKey('raw', t.encode(code), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: t.encode('familiezaak-scorebord-1'), iterations: 600_000 }, basis, 256);
  return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
}
async function sleutelVoor(p: Pakket) {
  if (staat.sleutel?.code !== p.code) zetBord({ sleutel: { code: p.code, waarde: await toegangssleutel(p.code) } });
  return staat.sleutel!.waarde;
}

export class BordFout extends Error {
  status: number;
  constructor(status: number, tekst: string) { super(tekst); this.status = status; }
}
async function vraag<T>(pad: string, sleutel: string, method = 'GET', inhoud?: unknown): Promise<T> {
  let r: Response;
  try {
    r = await fetch(new URL(`api/${pad}`, document.baseURI), { method, cache: 'no-store', headers: { Authorization: `Bearer ${sleutel}` }, body: inhoud ? JSON.stringify(inhoud) : undefined, signal: AbortSignal.timeout(15_000) });
  } catch {
    throw new BordFout(0, 'Er is geen verbinding met het scorebord.');
  }
  const x = await r.json().catch(() => null) as (T & { fout?: string }) | null;
  if (!r.ok || !x) throw new BordFout(r.status, x?.fout ?? 'Het scorebord heeft een storing. Probeer het straks nog een keer.');
  return x;
}

/** Alleen de zaak van vandaag uit het familiepakket telt, op de dag zelf en met de eerste poging. */
export function noteer(s: Spel, afgerond: number): boolean {
  if (!s.klaar || s.dag?.soort !== 'dag' || ['demo', 'eigen'].includes(s.dag.versie) || !PUNTEN.basis[s.zaak.n]) return false;
  const { datum } = s.dag;
  if (staat.eigen[datum]) return true;
  if (datumVan(afgerond) !== datum) return false;
  zetBord({ eigen: { ...staat.eigen, [datum]: { zaak: s.zaak.id, n: s.zaak.n, hints: s.hints, fouten: s.fouten, seconden: s.seconden, status: 'wacht' } } });
  return true;
}
export const wachtend = (b: Bordstaat) => Object.values(b.eigen).filter((e) => e.status === 'wacht').length;

let bezig: Promise<void> | null = null;
/** Verstuurt wat nog wacht. Vaker versturen kan geen kwaad: de server bewaart één score per persoon per dag. */
export const stuur = (p: Pakket | null): Promise<void> => (bezig ??= stuurEcht(p).finally(() => { bezig = null; }));
async function stuurEcht(p: Pakket | null) {
  const lid = p?.delen[0]?.familie.leden.find((l) => l.id === staat.speler);
  if (!p || !lid) return;
  // Steeds opnieuw kijken: er kan tijdens het versturen een score bij komen.
  for (;;) {
    const volgende = Object.entries(staat.eigen).find(([, e]) => e.status === 'wacht');
    if (!volgende) return;
    const [datum, e] = volgende;
    const { status: _, ...uitslag } = e;
    let status: EigenScore['status'] = 'binnen';
    try {
      await vraag('scores', await sleutelVoor(p), 'POST', { ...uitslag, datum, speler: lid.id, kant: lid.kant ?? 'V' });
    } catch (f) {
      // Alleen een score die nooit meer goed komt, wordt opgegeven. De rest blijft wachten.
      if (!(f instanceof BordFout) || f.status !== 400) throw f;
      status = 'geweigerd';
    }
    zetBord({ eigen: { ...staat.eigen, [datum]: { ...e, status } } });
  }
}

/** Eerst versturen, dan ophalen: dan staat je eigen score er meteen bij. */
export async function ververs(p: Pakket) {
  await stuur(p);
  const stand = await vraag<Stand>(`scores?speler=${encodeURIComponent(staat.speler)}`, await sleutelVoor(p));
  zetBord({ stand });
}

export async function wordBeheerder(code: string) {
  await vraag('scores', code);
  zetBord({ beheer: code });
}
export const alleScores = () => vraag<Stand>('scores', staat.beheer).then((s) => s.scores);
export const wisScore = (s: Score) => vraag(`scores/${s.datum}/${s.speler}`, staat.beheer, 'DELETE');
export const verplaatsScore = (s: Score, speler: string, kant: Score['kant']) => vraag(`scores/${s.datum}/${s.speler}`, staat.beheer, 'PATCH', { speler, kant });
export const wisSpeler = (id: string) => vraag(`spelers/${id}`, staat.beheer, 'DELETE');
