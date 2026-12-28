import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { behandel, hash, type Omgeving, type Opdracht } from '../server/index.ts';

/** De echte servercode met een echte SQLite erachter, maar zonder Cloudflare. */
export async function maakServer(sleutel: string, beheer = 'beheer-geheim') {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../server/migrations/0001_scores.sql', import.meta.url), 'utf8'));
  const opdracht = (sql: string, w: (string | number)[] = []): Opdracht => ({
    bind: (...x) => opdracht(sql, x),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...w).changes) } }),
    all: async <T>() => ({ results: db.prepare(sql).all(...w) as T[] }),
  });
  const s = {
    nu: Date.parse('2026-12-27T10:00:00Z'),
    ruim: true,
    verzoeken: [] as string[],
    db,
    vraag: async (method: string, pad: string, inhoud?: string | null, metSleutel = sleutel) => {
      s.verzoeken.push(`${method} ${pad}`);
      const env: Omgeving = { DB: { prepare: (sql) => opdracht(sql) }, LIMIET: { limit: async () => ({ success: s.ruim }) }, TOEGANG: await hash(sleutel), BEHEER: await hash(beheer) };
      const r = await behandel(new Request(`https://x.test${pad}`, { method, body: inhoud || undefined, headers: { Authorization: `Bearer ${metSleutel}` } }), env, s.nu);
      return { status: r.status, tekst: await r.text() };
    },
  };
  return s;
}
