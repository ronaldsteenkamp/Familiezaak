import { dagErbij, datumVan, maatOp } from '../src/spel/datum.ts';
import { PUNTEN, puntenVoor } from '../src/spel/punten.ts';

/** Het kleine stukje van D1 dat we gebruiken. In de tests zit er een gewone SQLite achter. */
export type Opdracht = { bind(...w: (string | number)[]): Opdracht; run(): Promise<{ meta: { changes: number } }>; all<T>(): Promise<{ results: T[] }> };
export type Omgeving = {
  DB: { prepare(sql: string): Opdracht };
  LIMIET: { limit(o: { key: string }): Promise<{ success: boolean }> };
  /** SHA-256 van de toegangssleutel (uit de familiecode afgeleid) en van de beheercode. */
  TOEGANG: string;
  BEHEER: string;
};

/** Een score die zonder internet is behaald, mag nog twee weken later binnenkomen. */
const DAGEN_LATER = 14;
const SPELER = /^[\w-]{1,40}$/;
const DATUM = /^\d{4}-\d\d-\d\d$/;

const antwoord = (inhoud: unknown, status = 200) =>
  new Response(JSON.stringify(inhoud), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff' } });
const nee = (status: number, fout: string) => antwoord({ fout }, status);

export async function hash(t: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
}
const geheel = (x: unknown, max: number): x is number => Number.isInteger(x) && (x as number) >= 0 && (x as number) <= max;
const isDatum = (x: unknown): x is string => typeof x === 'string' && DATUM.test(x) && !Number.isNaN(Date.parse(x)) && dagErbij(x, 0) === x;

async function lees(v: Request): Promise<Record<string, unknown> | null> {
  const t = await v.text();
  if (t.length > 1000) return null;
  try {
    const x: unknown = JSON.parse(t);
    return typeof x === 'object' && x !== null ? (x as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export async function behandel(v: Request, env: Omgeving, nu = Date.now()): Promise<Response> {
  const url = new URL(v.url);
  if (!url.pathname.startsWith('/api/')) return new Response('Niet gevonden', { status: 404 });
  const { success } = await env.LIMIET.limit({ key: v.headers.get('CF-Connecting-IP') ?? 'onbekend' });
  if (!success) return nee(429, 'Te veel verzoeken. Wacht even.');

  const sleutel = v.headers.get('Authorization')?.replace(/^Bearer /, '') ?? '';
  const h = await hash(sleutel);
  const beheer = !!env.BEHEER && h === env.BEHEER;
  if (!beheer && (!env.TOEGANG || h !== env.TOEGANG)) return nee(401, 'Deze familiecode klopt niet.');
  const vandaag = datumVan(nu);
  const [, , wat, datum, speler] = url.pathname.split('/');

  if (wat === 'scores' && !datum) {
    if (v.method === 'POST') {
      const x = await lees(v);
      if (!x || typeof x.speler !== 'string' || !SPELER.test(x.speler) || !['A', 'B', 'V'].includes(x.kant as string) || !isDatum(x.datum) || typeof x.zaak !== 'string' || !/^[\w+/=-]{1,120}$/.test(x.zaak))
        return nee(400, 'Deze score klopt niet.');
      // Loopt de klok van een telefoon voor, dan bewaart de app de score tot het echt die dag is.
      if (x.datum > vandaag) return nee(425, 'Deze dag is nog niet begonnen.');
      if (x.datum < dagErbij(vandaag, -DAGEN_LATER)) return nee(400, 'Deze dag telt niet meer mee.');
      const { n, hints, fouten, seconden } = x;
      if (!geheel(n, maatOp(x.datum)) || !PUNTEN.basis[n] || !geheel(hints, 999) || !geheel(fouten, 999) || !geheel(seconden, 999_999)) return nee(400, 'Deze score klopt niet.');
      // De server rekent de punten zelf uit. De eerste poging blijft staan, hoe vaak de app ook verstuurt.
      const r = await env.DB.prepare('INSERT INTO scores (speler, datum, kant, zaak, punten, seconden, hints) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING')
        .bind(x.speler, x.datum, x.kant as string, x.zaak, puntenVoor({ n, hints, fouten, seconden }).totaal, seconden, hints).run();
      return antwoord({ nieuw: r.meta.changes === 1 });
    }
    if (v.method === 'GET') {
      const { results } = await env.DB.prepare('SELECT speler, datum, kant, punten, seconden, hints FROM scores ORDER BY datum, speler').all<{ speler: string; datum: string }>();
      const ik = url.searchParams.get('speler');
      // Wie vandaag nog moet spelen, krijgt de uitslagen van vandaag niet eens toegestuurd.
      const magZien = beheer || results.some((s) => s.datum === vandaag && s.speler === ik);
      const scores = magZien ? results : results.filter((s) => s.datum !== vandaag);
      return antwoord({ vandaag, scores, verborgen: results.length - scores.length });
    }
  }
  if (!beheer) return nee(403, 'Dit kan alleen de beheerder.');
  if (wat === 'scores' && isDatum(datum) && speler && SPELER.test(speler)) {
    if (v.method === 'DELETE') {
      const r = await env.DB.prepare('DELETE FROM scores WHERE datum = ? AND speler = ?').bind(datum, speler).run();
      return antwoord({ weg: r.meta.changes });
    }
    if (v.method === 'PATCH') {
      const x = await lees(v);
      if (!x || typeof x.speler !== 'string' || !SPELER.test(x.speler) || !['A', 'B', 'V'].includes(x.kant as string)) return nee(400, 'Kies wie de score krijgt.');
      const r = await env.DB.prepare('UPDATE OR IGNORE scores SET speler = ?, kant = ? WHERE datum = ? AND speler = ?').bind(x.speler, x.kant as string, datum, speler).run();
      return r.meta.changes ? antwoord({ verplaatst: 1 }) : nee(409, 'Die persoon heeft op deze dag al een score.');
    }
  }
  if (wat === 'spelers' && datum && SPELER.test(datum) && v.method === 'DELETE') {
    const r = await env.DB.prepare('DELETE FROM scores WHERE speler = ?').bind(datum).run();
    return antwoord({ weg: r.meta.changes });
  }
  return nee(404, 'Niet gevonden.');
}

export default {
  async fetch(v: Request, env: Omgeving) {
    try {
      return await behandel(v, env);
    } catch (e) {
      console.error((e as Error).message);
      return nee(500, 'Het scorebord heeft een storing.');
    }
  },
};
