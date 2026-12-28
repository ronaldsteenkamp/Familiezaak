import { useState } from 'react';
import type { Familie } from '../family/model.ts';
import { leesCode, maakCode, schrijfPakket, toonCode, versleutel } from '../family/pakket.ts';
import type { Pakket } from '../opslag/opslag.ts';
import { deel, ICOON, Kopieer, Paneel } from './hulp.tsx';
import { Qr } from './Qr.tsx';

export function bewaarBestand(naam: string, inhoud: string) {
  const url = URL.createObjectURL(new Blob([inhoud], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = naam;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Alleen voor wie de familie beheert: het versleutelde pakket maken en de code uitdelen. */
export function Pakketscherm({ familie: f, pakket, zetPakket, terug }: { familie: Familie; pakket: Pakket | null; zetPakket: (p: Pakket) => boolean; terug: () => void }) {
  const [akkoord, setAkkoord] = useState(false);
  const [bezig, setBezig] = useState(false);
  const [melding, setMelding] = useState('');
  const [fout, setFout] = useState('');
  const [paneel, setPaneel] = useState<null | 'nieuw' | 'invoer'>(null);
  const [invoer, setInvoer] = useState('');
  const naamloos = [...f.leden, ...f.gasten].filter((l) => l.doetMee && !l.naam.trim()).length;
  const code = pakket?.code ?? '';
  const link = `${location.origin}${location.pathname}#/mee/${code}`;
  const zetCode = (c: string) => {
    if (!zetPakket({ code: c, tekst: '', delen: [] })) setFout('Bewaren lukt niet op dit toestel. Schrijf de code op voordat je de app sluit.');
    setPaneel(null);
    setMelding('');
  };
  const maak = async () => {
    setBezig(true);
    setFout('');
    try {
      const c = code || maakCode();
      const inhoud = schrijfPakket([await versleutel(f, c)]);
      if (!code) zetCode(c);
      bewaarBestand('familiepakket.json', inhoud);
      setMelding('Het pakket staat bij je downloads. Zet het nu op de site. De zaak van vandaag blijft gelijk; morgen gaat de nieuwe familie in.');
    } catch {
      setFout(globalThis.crypto?.subtle ? 'Het pakket kon niet worden gemaakt.' : 'Dit werkt alleen via een beveiligd adres (https).');
    }
    setBezig(false);
  };
  return (
    <main className="thuis familie">
      <header><button className="terugknop" onClick={terug} aria-label="Terug naar de familie">{ICOON.terug}</button><h1>Familiepakket</h1></header>
      <section>
        <p>In het pakket zitten {f.leden.length} mensen, {f.huisdieren.length} huisdieren, {f.feesten.length} feestzaken en {f.locaties.length} eigen {f.locaties.length === 1 ? 'huis' : 'huizen'}. Het is versleuteld: zonder de familiecode kan niemand het lezen.</p>
        {naamloos > 0 && <p className="waarschuwing">{naamloos === 1 ? 'Eén persoon die meedoet, heeft' : `${naamloos} mensen die meedoen, hebben`} nog geen naam.</p>}
        <div className="instellingen">
          <label><span><b>Iedereen in dit pakket vindt het goed om mee te doen</b><small>Bij kinderen hebben de ouders dat gezegd.</small></span><input type="checkbox" role="switch" checked={akkoord} onChange={(e) => setAkkoord(e.target.checked)} /></label>
        </div>
        <button className="knop groot" disabled={!akkoord || bezig || !f.leden.length || naamloos > 0} onClick={() => void maak()}>{bezig ? 'Versleutelen…' : 'Maak het pakket'}</button>
        {melding && <p role="status">{melding}</p>}
        {fout && <p role="alert" className="waarschuwing">{fout}</p>}
      </section>
      {code ? (
        <section>
          <h2>Familie uitnodigen</h2>
          <p>Stuur de link of laat de QR-code scannen. Dit werkt pas als het pakket op de site staat. Wie de code heeft, kan alles lezen, dus deel hem alleen met familie.</p>
          <Qr tekst={link} naam="QR-code om mee te doen" />
          <p className="code" data-code={code}>{toonCode(code)}</p>
          <div className="knoppen">
            <button className="knop" onClick={() => void deel(`Doe mee met De Familiezaak:\n${link}`).then(setMelding)}>Deel de link</button>
            <Kopieer tekst={toonCode(code)} knop="Kopieer de code" />
          </div>
          <button className="link" onClick={() => setPaneel('nieuw')}>Maak een andere code</button>
        </section>
      ) : (
        <section>
          <h2>Heb je al een code?</h2>
          <p>Maakte je het vorige pakket op een ander toestel? Gebruik dan dezelfde code, anders moet iedereen opnieuw beginnen.</p>
          <button className="knop rustig" onClick={() => setPaneel('invoer')}>Vul de bestaande code in</button>
        </section>
      )}
      {paneel === 'nieuw' && (
        <Paneel titel="Andere code maken?" sluit={() => setPaneel(null)}>
          <p>Iedereen heeft dan de nieuwe code nodig voor het volgende pakket. Met de oude code blijft een ouder pakket dat iemand heeft bewaard gewoon leesbaar.</p>
          <button className="knop" onClick={() => zetCode(maakCode())}>Maak een andere code</button>
          <button className="knop rustig" onClick={() => setPaneel('invoer')}>Vul een bestaande code in</button>
        </Paneel>
      )}
      {paneel === 'invoer' && (
        <Paneel titel="Bestaande code" sluit={() => setPaneel(null)}>
          <label className="veld"><span>Familiecode</span><input value={invoer} onChange={(e) => setInvoer(e.target.value)} autoComplete="off" spellCheck={false} /></label>
          <button className="knop" disabled={!leesCode(invoer)} onClick={() => zetCode(leesCode(invoer)!)}>Gebruik deze code</button>
        </Paneel>
      )}
    </main>
  );
}
