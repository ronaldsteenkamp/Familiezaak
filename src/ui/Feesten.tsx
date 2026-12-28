import { MAX, schoon } from '../family/bestand.ts';
import type { Familie, Feest } from '../family/model.ts';
import { kanOp } from '../scenes/eigen.ts';
import { dagTekst } from '../spel/dag.ts';
import { MATEN } from '../scenes/niveaus.ts';
import { NIVEAUNAAM } from '../text/uitslag.ts';
import { ICOON } from './hulp.tsx';
import { locatienamen } from './KiesZaak.tsx';
import { nieuweSeed } from './maakSpel.ts';

const twee = (n: number) => String(n).padStart(2, '0');
const dagenIn = (maand: number) => new Date(Date.UTC(2024, maand, 0)).getUTCDate();

export function Feesten({ familie: f, zetFamilie, terug }: { familie: Familie; zetFamilie: (f: Familie) => void; terug: () => void }) {
  const pas = (id: string, d: Partial<Feest>) => zetFamilie({ ...f, feesten: f.feesten.map((x) => (x.id === id ? { ...x, ...d } : x)) });
  const naam = (id: string) => f.leden.find((l) => l.id === id)?.naam.trim();
  return (
    <main className="thuis familie">
      <header><button className="terugknop" onClick={terug} aria-label="Terug naar de familie">{ICOON.terug}</button><h1>Feestzaken</h1></header>
      <section>
        <p>Een feestzaak verschijnt elk jaar op die dag in het album. Na het oplossen lees je jouw boodschap. Wie meedoet via het familiepakket ziet hem pas op de dag zelf.</p>
        <ul className="feesten">
          {f.feesten.map((x) => {
            const [maand, dag] = x.datum.split('-').map(Number) as [number, number];
            const datum = (m: number, d: number) => pas(x.id, { datum: `${twee(m)}-${twee(Math.min(d, dagenIn(m)))}` });
            return (
              <li key={x.id} data-feest={x.id}>
                <details open={!x.titel && !x.boodschap}>
                  <summary>{dagTekst(x.datum)}{(x.titel || naam(x.voor)) && `, ${x.titel || `voor ${naam(x.voor)}`}`}</summary>
                  <div className="formulier">
                    <div className="tweeling">
                      <label className="veld"><span>Dag</span><select value={dag} onChange={(e) => datum(maand, Number(e.target.value))}>{Array.from({ length: dagenIn(maand) }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></label>
                      <label className="veld"><span>Maand</span><select value={maand} onChange={(e) => datum(Number(e.target.value), dag)}>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{dagTekst(`${twee(i + 1)}-01`).slice(2)}</option>)}</select></label>
                    </div>
                    <label className="veld"><span>Voor wie</span><small>Doet zeker mee in de zaak.</small>
                      <select value={x.voor} onChange={(e) => pas(x.id, { voor: e.target.value })}><option value="">Voor iedereen</option>{f.leden.map((l) => <option key={l.id} value={l.id}>{l.naam.trim() || 'Naamloos'}</option>)}</select>
                    </label>
                    <label className="veld"><span>Titel</span><input value={x.titel} maxLength={MAX.titel} onChange={(e) => pas(x.id, { titel: schoon(e.target.value) })} /></label>
                    <label className="veld"><span>Boodschap</span><small>Te lezen na het oplossen.</small><textarea rows={4} value={x.boodschap} maxLength={MAX.boodschap} onChange={(e) => pas(x.id, { boodschap: schoon(e.target.value) })} /></label>
                    <div className="tweeling">
                      <label className="veld"><span>Niveau</span><select value={x.n} onChange={(e) => { const n = Number(e.target.value); pas(x.id, { n, locatie: kanOp(f, x.locatie, n) ? x.locatie : 'tuin' }); }}>{MATEN.map((n) => <option key={n} value={n}>{NIVEAUNAAM[n]}, {n}×{n}</option>)}</select></label>
                      <label className="veld"><span>Locatie</span><select value={x.locatie} onChange={(e) => pas(x.id, { locatie: e.target.value })}>{Object.entries(locatienamen(f)).filter(([l]) => l === x.locatie || kanOp(f, l, x.n)).map(([l, t]) => <option key={l} value={l}>{t}</option>)}</select></label>
                    </div>
                    <div className="keuzes" role="group" aria-label="Soort zaak">{(['moord', 'mild'] as const).map((t) => <button key={t} aria-pressed={x.toon === t} onClick={() => pas(x.id, { toon: t })}>{t === 'moord' ? 'Moordzaak' : 'Milde zaak'}</button>)}</div>
                    <button className="knop rustig" onClick={() => zetFamilie({ ...f, feesten: f.feesten.filter((y) => y.id !== x.id) })}>Verwijder deze feestzaak</button>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
        {f.feesten.length < MAX.feesten && <button className="knop" onClick={() => zetFamilie({ ...f, feesten: [...f.feesten, { id: `f-${nieuweSeed()}`, datum: '01-01', voor: '', titel: '', boodschap: '', locatie: 'tuin', n: 7, toon: 'mild' }] })}>Voeg een feestzaak toe</button>}
      </section>
    </main>
  );
}
