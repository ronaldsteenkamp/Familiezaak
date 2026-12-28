import { useEffect, useState } from 'react';
import { korteKant, type Familie, type Familielid } from '../family/model.ts';
import type { Pakket } from '../opslag/opslag.ts';
import { useBord, ververs, wachtend, zetBord, type Bordstaat } from '../opslag/scorebord.ts';
import { dagErbij, dagTekst, maandagVan } from '../spel/datum.ts';
import { puntenVoor } from '../spel/punten.ts';
import { tijdTekst, type Spel } from '../spel/spel.ts';
import { familiestrijd, inWeek, ranglijst, reeksen, weektitels, type Score } from '../spel/stand.ts';
import { ICOON, Paneel, useDatum } from './hulp.tsx';
import { Avatar } from './tekening/Avatar.tsx';

type Blad = 'vandaag' | 'week' | 'altijd' | 'reeksen';
const BLADEN: [Blad, string][] = [['vandaag', 'Vandaag'], ['week', 'Week'], ['altijd', 'Altijd'], ['reeksen', 'Reeksen']];
export const naamVan = (l?: Familielid) => l?.naam.trim() || 'Oud-speler';

/** Punten en uitleg na het oplossen van de zaak van vandaag. */
export function DagScore({ spel, naar }: { spel: Spel; naar: () => void }) {
  const bord = useBord();
  if (spel.dag?.soort !== 'dag' || ['demo', 'eigen'].includes(spel.dag.versie)) return null;
  const e = bord.eigen[spel.dag.datum];
  if (!e) return <p className="dagscore">Deze zaak telt niet mee voor het scorebord, want de dag was al voorbij.</p>;
  const p = puntenVoor(e);
  return (
    <div className="dagscore">
      <strong>{p.totaal} punten</strong>
      <p>{p.basis} voor de zaak, {p.bonus} voor snelheid{p.aftrek ? `, ${-p.aftrek} eraf voor hints en fouten` : ''}.</p>
      {e.status === 'wacht' && bord.speler && <p>Je score wordt verstuurd zodra er verbinding is.</p>}
      <button className="knop" onClick={naar}>{bord.speler ? 'Naar het scorebord' : 'Zet mij op het scorebord'}</button>
    </div>
  );
}

/** De twee gemiddelden van de week naast elkaar. */
export function Strijd({ week, familie }: { week: readonly Score[]; familie: Familie }) {
  const s = familiestrijd(week);
  const top = Math.max(s.A.gemiddeld ?? 0, s.B.gemiddeld ?? 0, 1);
  return (
    <div className="strijd">
      {(['A', 'B'] as const).map((k) => (
        <div key={k} data-strijd={k}>
          <span className={`kant kant-${k}`}>{korteKant(familie.kanten[k]).replace(/^./, (c) => c.toUpperCase())}</span>
          <span className="balk"><i style={{ width: `${((s[k].gemiddeld ?? 0) / top) * 100}%` }} /></span>
          <b>{s[k].gemiddeld ?? '–'}</b>
          <small>{s[k].gemiddeld === null ? `Telt mee vanaf twee spelers, nu ${s[k].deelnemers}` : `Gemiddeld van ${s[k].deelnemers} spelers`}</small>
        </div>
      ))}
    </div>
  );
}

function WieBenJij({ familie, bord, sluit }: { familie: Familie; bord: Bordstaat; sluit: () => void }) {
  const [twijfel, setTwijfel] = useState<Familielid | null>(null);
  const kies = (l: Familielid) => { zetBord({ speler: l.id }); sluit(); };
  const speeltAl = (id: string) => bord.stand?.scores.some((s) => s.speler === id);
  return (
    <section>
      <h2>Wie ben jij?</h2>
      <p>Dan komen jouw punten bij de goede persoon. Je kiest dit één keer.</p>
      <div className="muur vier">
        {familie.leden.map((l) => (
          <button key={l.id} className="foto" data-ik={l.id} aria-pressed={l.id === bord.speler} onClick={() => (speeltAl(l.id) && l.id !== bord.speler ? setTwijfel(l) : kies(l))}>
            <span className="plaat"><Avatar u={l.uiterlijk} dichtbij /></span><span className="naam">{naamVan(l)}</span>
          </button>
        ))}
      </div>
      {twijfel && (
        <Paneel titel={`Ben jij ${naamVan(twijfel)}?`} sluit={() => setTwijfel(null)}>
          <p>{naamVan(twijfel)} staat al op het scorebord. Ga alleen door als jij dat bent, bijvoorbeeld op een nieuwe telefoon.</p>
          <button className="knop" onClick={() => kies(twijfel)}>Ja, dat ben ik</button>
        </Paneel>
      )}
    </section>
  );
}

export function Scorebord({ pakket, terug, naarMeedoen, naarBeheer }: { pakket: Pakket | null; terug: () => void; naarMeedoen: () => void; naarBeheer: () => void }) {
  const bord = useBord();
  const datum = useDatum();
  const [blad, setBlad] = useState<Blad>('vandaag');
  const [wissel, setWissel] = useState(false);
  const [fout, setFout] = useState('');
  const familie = pakket?.delen[0]?.familie;
  const ik = familie?.leden.find((l) => l.id === bord.speler);
  useEffect(() => {
    if (!pakket?.delen.length) return;
    let weg = false;
    const haal = () => {
      if (document.visibilityState === 'visible') ververs(pakket).then(() => !weg && setFout(''), (e: Error) => !weg && setFout(e.message));
    };
    haal();
    addEventListener('online', haal);
    document.addEventListener('visibilitychange', haal);
    return () => { weg = true; removeEventListener('online', haal); document.removeEventListener('visibilitychange', haal); };
  }, [pakket, bord.speler, datum]);

  const kop = <header><button className="terugknop" onClick={terug} aria-label="Terug naar het album">{ICOON.terug}</button><h1>Scorebord</h1></header>;
  if (!familie) return <main className="thuis familie">{kop}<section><p>Het scorebord is voor wie meedoet met de familiecode.</p><button className="knop" onClick={naarMeedoen}>Vul de familiecode in</button></section></main>;

  const lid = (id: string) => familie.leden.find((l) => l.id === id);
  const scores = bord.stand?.scores ?? [];
  const week = inWeek(scores, datum);
  const vorige = inWeek(scores, dagErbij(datum, -7));
  const wacht = wachtend(bord);
  const verborgen = bord.stand?.vandaag === datum ? bord.stand.verborgen : 0;
  const rij = (id: string, plaats: number, detail: string, waarde: string) => {
    const l = lid(id);
    return (
      <li key={id} data-speler={id} className={id === bord.speler ? 'ik' : ''}>
        <b className="plaats">{plaats}</b>
        <span className="mini">{l && <Avatar u={l.uiterlijk} dichtbij />}</span>
        <span className="tekst"><strong>{naamVan(l)}</strong><small>{detail}</small></span>
        <b className="waarde">{waarde}</b>
      </li>
    );
  };
  const lijst = (s: readonly Score[], leeg: string, eendag = false) => {
    const r = ranglijst(s);
    if (!r.length) return <p>{leeg}</p>;
    return <ol className="stand">{r.map((x) => rij(x.speler, x.plaats, eendag ? `${tijdTekst(x.seconden)}, ${s.find((y) => y.speler === x.speler)!.hints} hints`.replace(', 1 hints', ', 1 hint') : `${x.zaken} ${x.zaken === 1 ? 'zaak' : 'zaken'}`, String(x.punten)))}</ol>;
  };
  const titels = (s: readonly Score[]) => <ul className="titels">{weektitels(s).map((t) => <li key={t.titel}><span className="gezichten">{t.spelers.slice(0, 3).map((id) => { const l = lid(id); return l && <Avatar key={id} u={l.uiterlijk} dichtbij />; })}</span><span className="tekst"><strong>{t.titel}</strong><small>{new Intl.ListFormat('nl').format(t.spelers.map((id) => naamVan(lid(id))))}: {t.uitleg}</small></span></li>)}</ul>;
  const langst = reeksen(scores, datum);
  const dagen = (n: number) => `${n} ${n === 1 ? 'dag' : 'dagen'}`;

  return (
    <main className="thuis familie">
      {kop}
      {fout && <p role="status" className="waarschuwing">{fout} {bord.stand && 'Je ziet de laatst bekende stand.'}</p>}
      {(!ik || wissel) ? <WieBenJij familie={familie} bord={bord} sluit={() => setWissel(false)} /> : (
        <>
          {wacht > 0 && <p role="status">{wacht === 1 ? 'Eén score wacht' : `${wacht} scores wachten`} nog op verbinding.</p>}
          <div className="toon bladen" role="group" aria-label="Overzicht">{BLADEN.map(([k, t]) => <button key={k} aria-pressed={k === blad} onClick={() => setBlad(k)}>{t}</button>)}</div>
          {!bord.stand ? !fout && <p>Stand ophalen…</p> : blad === 'vandaag' ? (
            <section>
              {verborgen > 0 && <p>{verborgen === 1 ? 'Eén speler is' : `${verborgen} spelers zijn`} al klaar. Los eerst zelf de zaak van vandaag op, dan zie je de uitslag.</p>}
              {!verborgen && lijst(scores.filter((s) => s.datum === datum), 'Nog niemand heeft de zaak van vandaag opgelost.', true)}
            </section>
          ) : blad === 'week' ? (
            <>
              <section><h2>Familie tegen familie</h2><Strijd week={week} familie={familie} /></section>
              <section><h2>Deze week</h2>{lijst(week, 'Deze week heeft nog niemand punten.')}{verborgen > 0 && <p className="klein">De punten van vandaag komen erbij als je zelf klaar bent.</p>}</section>
              {week.length > 0 && <section><h2>Titels tot nu toe</h2>{titels(week)}</section>}
              {vorige.length > 0 && <section><h2>Vorige week</h2><p>Van {dagTekst(maandagVan(dagErbij(datum, -7)))} tot en met {dagTekst(dagErbij(maandagVan(datum), -1))}.</p><Strijd week={vorige} familie={familie} />{titels(vorige)}</section>}
            </>
          ) : blad === 'altijd' ? <section>{lijst(scores, 'Er zijn nog geen punten.')}</section>
            : <section><p>Zo veel dagen achter elkaar de zaak van vandaag opgelost.</p>{langst.length ? <ol className="stand">{langst.map((r) => rij(r.speler, 1 + langst.filter((x) => x.langste > r.langste).length, r.nu ? `Nu ${dagen(r.nu)}` : 'Nu geen reeks', dagen(r.langste)))}</ol> : <p>Er zijn nog geen reeksen.</p>}</section>}
          <section>
            <p>Jij speelt als {naamVan(ik)}.</p>
            <button className="link" onClick={() => setWissel(true)}>Ik ben iemand anders</button>
            {bord.beheer && <button className="link" onClick={naarBeheer}>Scores beheren</button>}
          </section>
        </>
      )}
    </main>
  );
}
