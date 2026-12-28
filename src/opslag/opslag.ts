import { leesFamilie, leesLocaties, schrijfFamilie } from '../family/bestand.ts';
import { wisWeg } from '../family/bezetting.ts';
import { DEMOFAMILIE } from '../family/demo.ts';
import type { Familie } from '../family/model.ts';
import { CodeFout, leesPakket, openPakket, type Deel } from '../family/pakket.ts';
import type { EigenLocatie } from '../scenes/eigen.ts';
import type { Spel } from '../spel/spel.ts';

/** Voortgang in IndexedDB. Bij een fout (bijvoorbeeld privémodus) speel je gewoon door, zonder te bewaren. */
let db: Promise<IDBDatabase> | null = null;
const open = () =>
  (db ??= new Promise((goed, fout) => {
    const r = indexedDB.open('familiezaak', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('spellen', { keyPath: 'id' });
    r.onsuccess = () => goed(r.result);
    r.onerror = () => fout(r.error);
  }));

async function met<T>(soort: IDBTransactionMode, doe: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const t = (await open()).transaction('spellen', soort);
  const r = doe(t.objectStore('spellen'));
  return new Promise((goed, fout) => {
    t.oncomplete = () => goed(r.result);
    t.onerror = t.onabort = () => fout(t.error);
  });
}

export const bewaar = (s: Spel) => met('readwrite', (o) => o.put({ ...s, gewijzigd: Date.now() })).then(() => true, () => false);
export const laad = (id: string) => met<Spel | undefined>('readonly', (o) => o.get(id)).catch(() => undefined);
export const alle = () =>
  met<Spel[]>('readonly', (o) => o.getAll()).then((l) => l.sort((a, b) => b.gewijzigd - a.gewijzigd), () => []);
export const verwijder = (id: string) => met('readwrite', (o) => o.delete(id)).catch(() => undefined);

export type Instellingen = { tikPlaatst: boolean; groteTekst: boolean; uitlegGezien: boolean };
const STANDAARD: Instellingen = { tikPlaatst: false, groteTekst: false, uitlegGezien: false };
export function laadInstellingen(): Instellingen {
  try {
    return { ...STANDAARD, ...JSON.parse(localStorage.getItem('familiezaak.instellingen') ?? '{}') };
  } catch {
    return STANDAARD;
  }
}
export function bewaarInstellingen(i: Instellingen) {
  try {
    localStorage.setItem('familiezaak.instellingen', JSON.stringify(i));
  } catch {
    // Zonder opslag gelden de instellingen tot je de app sluit.
  }
}

/** De familie staat alleen op dit toestel. Zonder eigen familie speel je met de demofamilie. */
export function laadFamilie(): { familie: Familie; eigen: boolean } {
  try {
    const t = localStorage.getItem('familiezaak.familie');
    if (t) return { familie: leesFamilie(JSON.parse(t)), eigen: true };
  } catch {
    // Onleesbaar: val terug op de demofamilie en laat het opgeslagen bestand staan.
  }
  return { familie: DEMOFAMILIE, eigen: false };
}
export function bewaarFamilie(f: Familie): boolean {
  try {
    localStorage.setItem('familiezaak.familie', schrijfFamilie(f));
    return true;
  } catch {
    return false;
  }
}
/** Even met de verzonnen personages spelen. De eigen familie blijft gewoon bewaard. */
export const laadStandaard = () => { try { return localStorage.getItem('familiezaak.standaard') === '1'; } catch { return false; } };
export const bewaarStandaard = (aan: boolean) => { try { aan ? localStorage.setItem('familiezaak.standaard', '1') : localStorage.removeItem('familiezaak.standaard'); } catch { /* dan alleen tot de app dichtgaat */ } };
export const wisFamilie = () => { try { localStorage.removeItem('familiezaak.familie'); } catch { /* niets bewaard */ } };

/** Zelf getekende huizen. Los van de familie, zodat je ook met een familiepakket kunt tekenen. */
export function laadLocaties(): EigenLocatie[] {
  try {
    return leesLocaties(JSON.parse(localStorage.getItem('familiezaak.huizen') ?? '[]'));
  } catch {
    return [];
  }
}
export function bewaarLocaties(l: EigenLocatie[]): boolean {
  try {
    localStorage.setItem('familiezaak.huizen', JSON.stringify(l));
    return true;
  } catch {
    return false;
  }
}

/** Alle zaken met echte familie erin weg: ook familienamen, dieren en eigen teksten zijn dan verdwenen. */
export async function wisFamiliezaken() {
  for (const s of await alle()) if (s.bezetting?.personen.some((p) => p.id.startsWith('p-'))) await verwijder(s.id);
}

/** Haalt verwijderde mensen uit alle bewaarde zaken. Zelfgeschreven teksten gaan mee, want daar kan een naam in staan. */
export async function ruimOp(bekend: ReadonlySet<string>) {
  for (const s of await alle()) {
    const bezetting = s.bezetting && wisWeg(s.bezetting, bekend);
    if (bezetting) await met('readwrite', (o) => o.put({ ...s, bezetting, eigen: undefined })).catch(() => undefined);
  }
}

/** De familiecode met het laatst opgehaalde pakket. Zonder `delen` is er alleen nog een code. */
export type Pakket = { code: string; tekst: string; delen: Deel[] };
export function laadPakket(): Pakket | null {
  try {
    const p = JSON.parse(localStorage.getItem('familiezaak.pakket') ?? 'null') as Pakket | null;
    return p && { ...p, delen: p.delen.map((d) => ({ ...d, familie: leesFamilie(d.familie) })) };
  } catch {
    return null;
  }
}
export function bewaarPakket(p: Pakket | null): boolean {
  try {
    if (p) localStorage.setItem('familiezaak.pakket', JSON.stringify(p));
    else localStorage.removeItem('familiezaak.pakket');
    return true;
  } catch {
    return false;
  }
}

let geweigerd = '';
/** Kijkt of er een nieuwer pakket op de site staat. Geeft hetzelfde pakket terug als er niets veranderd is. */
export async function haalPakket(p: Pakket): Promise<Pakket> {
  if (!globalThis.crypto?.subtle) throw new Error('Meedoen werkt alleen via een beveiligd adres (https).');
  let r: Response;
  try {
    r = await fetch(new URL('pakket.json', document.baseURI), { cache: 'no-store' });
  } catch {
    throw new Error('Er is geen verbinding. Probeer het straks nog een keer.');
  }
  const tekst = r.ok ? await r.text() : '';
  if (tekst && tekst === p.tekst) return p;
  if (tekst + p.code === geweigerd) throw new CodeFout('Deze code past niet bij het nieuwste familiepakket.');
  try { leesPakket(tekst); } catch (e) {
    // Een lege site geeft een gewone webpagina of een 404.
    throw tekst.startsWith('{') ? e : new Error('Er staat nog geen familiepakket klaar.');
  }
  try {
    return { code: p.code, tekst, delen: await openPakket(tekst, p.code) };
  } catch (e) {
    geweigerd = tekst + p.code;
    throw e;
  }
}
