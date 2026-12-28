import { leesFamilie, schrijfFamilie } from './bestand.ts';
import type { Familie } from './model.ts';

/** Eén versleutelde familie. `vanaf` is de dag waarop de dagelijkse zaak haar gaat gebruiken; leeg is meteen. */
export type Envelop = { vanaf: string; rondes: number; salt: string; iv: string; data: string };
/** Wat er op de site staat: de nieuwste familie eerst, en zo nodig de vorige voor de zaak van vandaag. */
export type Pakketbestand = { soort: 'familiezaak-pakket'; versie: 1; delen: Envelop[] };
export type Deel = { vanaf: string; versie: string; familie: Familie };

export class CodeFout extends Error {}

const RONDES = 600_000;
const LABEL = new TextEncoder().encode('familiezaak-pakket-1');
// Zonder I, L, O en U: die lijken te veel op andere tekens.
const TEKENS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const LENGTE = 20;

const naar64 = (b: Uint8Array) => btoa(Array.from(b, (x) => String.fromCharCode(x)).join(''));
const van64 = (t: string) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
const willekeurig = (n: number) => crypto.getRandomValues(new Uint8Array(n));

/** Twintig tekens van vijf bits: niet te raden, ook niet met veel rekenkracht. */
export const maakCode = () => Array.from(willekeurig(LENGTE), (x) => TEKENS[x % 32]).join('');
export const toonCode = (code: string) => code.match(/.{1,4}/g)!.join('-');
/** Vergeeft spaties, streepjes, kleine letters en verwisselde O en I. Ook een hele link mag. */
export function leesCode(t: string): string | null {
  const kaal = (t.split('#/mee/')[1] ?? t).toUpperCase().replace(/[\s\p{Pd}]/gu, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  return kaal.length === LENGTE && [...kaal].every((c) => TEKENS.includes(c)) ? kaal : null;
}

async function sleutel(code: string, salt: Uint8Array<ArrayBuffer>, rondes: number, doel: KeyUsage) {
  const basis = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rondes }, basis, { name: 'AES-GCM', length: 256 }, false, [doel]);
}

export async function versleutel(familie: Familie, code: string): Promise<Envelop> {
  const salt = willekeurig(16);
  const iv = willekeurig(12);
  // De versie reist versleuteld mee, zodat elk toestel dezelfde dagelijkse zaak maakt.
  const inhoud = JSON.stringify({ versie: naar64(willekeurig(9)), familie: JSON.parse(schrijfFamilie(familie)) });
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: LABEL }, await sleutel(code, salt, RONDES, 'encrypt'), new TextEncoder().encode(inhoud));
  return { vanaf: '', rondes: RONDES, salt: naar64(salt), iv: naar64(iv), data: naar64(new Uint8Array(data)) };
}

async function ontsleutel(e: Envelop, code: string): Promise<Deel> {
  let klaar: ArrayBuffer;
  try {
    klaar = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: van64(e.iv), additionalData: LABEL }, await sleutel(code, van64(e.salt), e.rondes, 'decrypt'), van64(e.data));
  } catch {
    throw new CodeFout('Deze code past niet bij het familiepakket. Kijk of je hem goed hebt overgenomen.');
  }
  const x = JSON.parse(new TextDecoder().decode(klaar)) as { versie: unknown; familie: unknown };
  return { vanaf: e.vanaf, versie: String(x.versie), familie: leesFamilie(x.familie) };
}

export const schrijfPakket = (delen: Envelop[]) => JSON.stringify({ soort: 'familiezaak-pakket', versie: 1, delen } satisfies Pakketbestand);
export function leesPakket(tekst: string): Pakketbestand {
  const fout = new Error('Dit is geen familiepakket van De Familiezaak.');
  let x: Partial<Pakketbestand> | null;
  try { x = JSON.parse(tekst); } catch { throw fout; }
  if (x?.soort !== 'familiezaak-pakket' || !Array.isArray(x.delen) || !x.delen.length) throw fout;
  if (x.versie !== 1) throw new Error('Dit familiepakket is van een nieuwere versie van de app. Sluit de app en open hem opnieuw.');
  const delen = x.delen.slice(0, 2).map(({ vanaf, rondes, salt, iv, data }) => {
    const goed = [salt, iv, data].every((t) => typeof t === 'string' && /^[A-Za-z0-9+/]+=*$/.test(t));
    if (!goed || !Number.isInteger(rondes) || rondes < 100_000 || rondes > 5_000_000 || typeof vanaf !== 'string' || !/^(\d{4}-\d\d-\d\d)?$/.test(vanaf)) throw fout;
    return { vanaf, rondes, salt, iv, data };
  });
  return { soort: 'familiezaak-pakket', versie: 1, delen };
}

/** De nieuwste familie moet open kunnen. De vorige mag met een oude code gemaakt zijn; die slaan we dan over. */
export async function openPakket(tekst: string, code: string): Promise<Deel[]> {
  const [nieuw, vorige] = leesPakket(tekst).delen;
  const uit = [await ontsleutel(nieuw!, code)];
  if (vorige) await ontsleutel(vorige, code).then((d) => uit.push(d), () => undefined);
  return uit;
}

/** Welke familie op deze dag voor de dagelijkse zaak geldt. */
export const geldigOp = <T extends { vanaf: string }>(delen: readonly T[], datum: string): T | undefined => delen.find((d) => d.vanaf <= datum) ?? delen[0];

/** Zet een nieuw pakket klaar. Het gaat morgen in; tot dan houdt iedereen de familie van vandaag. */
export function volgPakketOp(oud: Pakketbestand | null, nieuw: Envelop, vandaag: string, morgen: string): Pakketbestand {
  if (oud?.delen[0]!.data === nieuw.data) return oud;
  const nu = oud && geldigOp(oud.delen, vandaag);
  return { soort: 'familiezaak-pakket', versie: 1, delen: nu ? [{ ...nieuw, vanaf: morgen }, nu] : [{ ...nieuw, vanaf: '' }] };
}
