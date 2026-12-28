import { useEffect, useState } from 'react';
import type { Familie } from '../family/model.ts';
import { alleScores, useBord, verplaatsScore, wisScore, wisSpeler, wordBeheerder } from '../opslag/scorebord.ts';
import { dagTekst } from '../spel/datum.ts';
import { tijdTekst } from '../spel/spel.ts';
import type { Score } from '../spel/stand.ts';
import { ICOON, Paneel } from './hulp.tsx';
import { naamVan } from './Scorebord.tsx';

/** Voor de beheerder: een score bij de goede persoon zetten of weghalen. */
export function Beheer({ uitLink, familie, terug }: { uitLink: string; familie: Familie | undefined; terug: () => void }) {
  const bord = useBord();
  const [invoer, setInvoer] = useState(uitLink);
  const [fout, setFout] = useState('');
  const [scores, setScores] = useState<Score[] | null>(null);
  const [wie, setWie] = useState('');
  const [doel, setDoel] = useState<Score | null>(null);
  const [alles, setAlles] = useState(false);
  const doe = (w: Promise<unknown>) => w.then(() => alleScores()).then((s) => { setScores(s); setFout(''); }, (e: Error) => setFout(e.message)).finally(() => { setDoel(null); setAlles(false); });
  const open = (code: string) => void doe(wordBeheerder(code.trim()));
  useEffect(() => { if (uitLink) open(uitLink); else if (bord.beheer) void doe(Promise.resolve()); }, []); // eslint-disable-line

  const lid = (id: string) => familie?.leden.find((l) => l.id === id);
  const ids = [...new Set((scores ?? []).map((s) => s.speler))];
  const mijn = (scores ?? []).filter((s) => s.speler === wie).reverse();
  return (
    <main className="thuis familie">
      <header><button className="terugknop" onClick={terug} aria-label="Terug naar het scorebord">{ICOON.terug}</button><h1>Scores beheren</h1></header>
      {fout && <p role="alert" className="waarschuwing">{fout}</p>}
      {!bord.beheer ? (
        <section>
          <form className="formulier" onSubmit={(e) => { e.preventDefault(); open(invoer); }}>
            <label className="veld"><span>Beheercode</span><input value={invoer} onChange={(e) => setInvoer(e.target.value)} autoComplete="off" spellCheck={false} /></label>
            <button className="knop groot" disabled={!invoer.trim()}>Open het beheer</button>
          </form>
        </section>
      ) : scores && (
        <section className="formulier">
          <p>Heeft iemand de verkeerde persoon gekozen? Laat die persoon op het eigen toestel “Ik ben iemand anders” kiezen en zet de score hier goed.</p>
          <label className="veld"><span>Persoon</span>
            <select value={wie} onChange={(e) => setWie(e.target.value)}><option value="">Kies iemand</option>{ids.map((id) => <option key={id} value={id}>{naamVan(lid(id))}</option>)}</select>
          </label>
          {wie && !mijn.length && <p role="status">Geen scores meer.</p>}
          {mijn.length > 0 && (
            <>
              <ol className="stand">{mijn.map((s) => (
                <li key={s.datum}><span className="tekst"><strong>{dagTekst(s.datum)}</strong><small>{tijdTekst(s.seconden)}, hints: {s.hints}</small></span><b className="waarde">{s.punten}</b><button className="weg" aria-label={`Score van ${dagTekst(s.datum)} aanpassen`} onClick={() => setDoel(s)}>{ICOON.potlood}</button></li>
              ))}</ol>
              <button className="knop rustig" onClick={() => setAlles(true)}>Verwijder alle scores van {naamVan(lid(wie))}</button>
            </>
          )}
        </section>
      )}
      {doel && (
        <Paneel titel={`Score van ${dagTekst(doel.datum)}`} sluit={() => setDoel(null)}>
          <label className="veld"><span>Hoort bij</span>
            <select value="" onChange={(e) => { const l = lid(e.target.value)!; void doe(verplaatsScore(doel, l.id, l.kant ?? 'V')); }}>
              <option value="">Kies de goede persoon</option>{familie?.leden.filter((l) => l.id !== doel.speler).map((l) => <option key={l.id} value={l.id}>{naamVan(l)}</option>)}
            </select>
          </label>
          <button className="knop rustig" onClick={() => void doe(wisScore(doel))}>Verwijder deze score</button>
        </Paneel>
      )}
      {alles && (
        <Paneel titel="Alle scores verwijderen?" sluit={() => setAlles(false)}>
          <p>Alle punten van {naamVan(lid(wie))} verdwijnen bij iedereen. Dit kun je niet ongedaan maken.</p>
          <button className="knop" onClick={() => void doe(wisSpeler(wie))}>Verwijder alle scores</button>
        </Paneel>
      )}
    </main>
  );
}
