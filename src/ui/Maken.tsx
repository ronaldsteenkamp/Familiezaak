import { useState } from 'react';
import { schoon } from '../family/bestand.ts';
import type { Familie } from '../family/model.ts';
import { verdeelZelf } from '../family/rolverdeling.ts';
import { WAPENS } from '../scenes/voorwerpen.ts';
import { hoofdletter } from '../text/aanwijzingen.ts';
import { ICOON } from './hulp.tsx';
import { KiesZaak, type Plek } from './KiesZaak.tsx';
import { maakSpel, nieuweSeed } from './maakSpel.ts';
import { Avatar } from './tekening/Avatar.tsx';

export function Maken({ familie: f, open, naarHuizen, terug }: { familie: Familie; open: (id: string) => void; naarHuizen: () => void; terug: () => void }) {
  const [plek, setPlek] = useState<Plek>({ locatie: 'woonboot', n: 6, toon: 'moord' });
  const [mee, setMee] = useState<string[]>([]);
  const [slachtoffer, setSlachtoffer] = useState('');
  const [dader, setDader] = useState('');
  const [wapen, setWapen] = useState('');
  const [tekst, setTekst] = useState({ titel: '', inleiding: '', slot: '' });
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState('');
  const [seed] = useState(nieuweSeed);

  const mensen = [...f.leden, ...f.gasten].filter((l) => l.doetMee);
  const naam = (id: string) => mensen.find((l) => l.id === id)!.naam.trim() || 'Naamloos';
  const vast = new Set([...mee, slachtoffer, dader].filter(Boolean));
  let rollen: ReturnType<typeof verdeelZelf> | null = null;
  let probleem = '';
  try { rollen = verdeelZelf(f, plek.n, { mee, slachtoffer, dader }, seed); } catch (e) { probleem = (e as Error).message; }

  const start = async () => {
    if (!rollen) return;
    setBezig(true);
    setFout('');
    try {
      const eigen = { titel: tekst.titel.trim(), inleiding: tekst.inleiding.trim(), slot: tekst.slot.trim() };
      open(await maakSpel({ familie: f, ...plek, rollen, seed, wapen: wapen || undefined, eigen }));
    } catch {
      setFout('Deze zaak kon niet worden gemaakt. Probeer het nog een keer.');
      setBezig(false);
    }
  };
  const kiesPersoon = (label: string, nu: string, zet: (id: string) => void, mag: 'magDader' | 'magSlachtoffer', ander: string) => (
    <label className="veld"><span>{label}</span>
      <select value={nu} onChange={(e) => zet(e.target.value)}>
        <option value="">Laat de app kiezen</option>
        {f.leden.filter((l) => l.doetMee && l[mag] && l.id !== ander).map((l) => <option key={l.id} value={l.id}>{naam(l.id)}</option>)}
      </select>
    </label>
  );
  const veld = (k: keyof typeof tekst, label: string, max: number, hint: string) => (
    <label className="veld"><span>{label}</span><small>{hint}</small>
      {k === 'titel'
        ? <input value={tekst[k]} maxLength={max} onChange={(e) => setTekst({ ...tekst, [k]: schoon(e.target.value) })} />
        : <textarea rows={3} value={tekst[k]} maxLength={max} onChange={(e) => setTekst({ ...tekst, [k]: schoon(e.target.value) })} />}
    </label>
  );
  return (
    <main className="thuis familie">
      <header><button className="terugknop" onClick={terug} aria-label="Terug naar het album">{ICOON.terug}</button><h1>Eigen zaak</h1></header>
      <section><KiesZaak familie={f} plek={plek} zet={setPlek} naarHuizen={naarHuizen} /></section>
      <section>
        <h2>Wie doen er zeker mee?</h2>
        <p>{vast.size} van {plek.n} gekozen.{vast.size < plek.n && " De app vult de rest aan."}</p>
        <div className="muur vier" role="group" aria-label="Wie doen er mee">
          {mensen.map((l) => (
            <button key={l.id} className="foto" data-mee={l.id} aria-pressed={vast.has(l.id)} disabled={l.id === slachtoffer || l.id === dader} onClick={() => setMee(mee.includes(l.id) ? mee.filter((x) => x !== l.id) : [...mee, l.id])}>
              <span className="plaat"><Avatar u={l.uiterlijk} dichtbij /></span><span className="naam">{naam(l.id).replace(/^de /, '')}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="formulier">
        {kiesPersoon('Slachtoffer', slachtoffer, setSlachtoffer, 'magSlachtoffer', dader)}
        {kiesPersoon('Dader', dader, setDader, 'magDader', slachtoffer)}
        {dader && <p className="klein">Je weet nu zelf al wie het was. Leuk om iemand anders te laten spelen.</p>}
        {plek.toon === 'moord' && (
          <label className="veld"><span>Wapen</span>
            <select value={wapen} onChange={(e) => setWapen(e.target.value)}><option value="">Laat de app kiezen</option>{WAPENS.map((w) => <option key={w.id} value={w.id}>{hoofdletter(w.naam)}</option>)}</select>
          </label>
        )}
        {veld('titel', 'Titel', 32, 'Leeg: de app kiest een titel.')}
        {veld('inleiding', 'Inleiding', 140, 'Te lezen aan het begin van de zaak.')}
        {veld('slot', 'Slottekst', 200, 'Te lezen na het oplossen.')}
      </section>
      <section>
        {probleem && <p role="alert" className="waarschuwing">{probleem}</p>}
        <button className="knop groot" disabled={bezig || !rollen} onClick={start}>{bezig ? 'Even geduld…' : 'Maak de zaak'}</button>
        {fout && <p role="alert">{fout}</p>}
      </section>
    </main>
  );
}
