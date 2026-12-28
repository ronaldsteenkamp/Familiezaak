import { useRef, useState } from 'react';
import { leesFamilie, MAX, schoon, schrijfFamilie, voegSamen } from '../family/bestand.ts';
import { DEMOFAMILIE } from '../family/demo.ts';
import { nieuwLid } from '../family/keuzes.ts';
import { korteKant, type Familie, type Familielid } from '../family/model.ts';
import { ICOON, Paneel } from './hulp.tsx';
import { bewaarBestand } from './Pakketscherm.tsx';
import { VasteGezichten } from './Personage.tsx';
import { Avatar } from './tekening/Avatar.tsx';

const BEGIN: Familie = { kanten: { A: 'de familie A', B: 'de familie B' }, leden: [], gasten: DEMOFAMILIE.gasten, huisdieren: [], voorwerpen: [], feesten: [], locaties: [] };
export type FamilieProps = { familie: Familie; eigen: boolean; zetFamilie: (f: Familie) => void; bewaard: boolean };
type Pakketdeel = { uitPakket: boolean; heeftPakket: boolean; /** De familie die klaarstaat terwijl je met de standaardpersonages speelt. */ pauze: Familie | null; zetStandaard: (aan: boolean) => void; naar: (pad: string) => void; stopEigen: () => void; vergeet: () => void };

export function Familiescherm({ familie: f, eigen, zetFamilie, bewaard, open, spullen, terug, uitPakket, heeftPakket, pauze, zetStandaard, naar, stopEigen, vergeet }: FamilieProps & Pakketdeel & { spullen: () => void; open: (id: string) => void; terug: () => void }) {
  const kiezer = useRef<HTMLInputElement>(null);
  const [fout, setFout] = useState('');
  const [nieuw, setNieuw] = useState<Familie | null>(null);
  const [gelukt, setGelukt] = useState('');
  const [vraag, setVraag] = useState<null | 'eigen' | 'pakket' | 'weg'>(null);

  const voegToe = (kant: 'A' | 'B' | null) => {
    const id = `p-${Array.from(crypto.getRandomValues(new Uint32Array(2)), (x) => x.toString(36)).join('')}`;
    zetFamilie({ ...f, leden: [...f.leden, nieuwLid(f, kant, id)] });
    open(id);
  };
  const lees = async (bestand: File) => {
    setFout('');
    setGelukt('');
    try {
      if (bestand.size > 1_000_000) throw new Error('Dit bestand is te groot.');
      const tekst = await bestand.text();
      let inhoud: unknown;
      try { inhoud = JSON.parse(tekst); } catch { throw new Error('Dit is geen familiebestand van De Familiezaak.'); }
      const gelezen = leesFamilie(inhoud);
      if (eigen && f.leden.length) setNieuw(gelezen);
      // Een bestand met alleen avatars heeft geen gastrollen of familienamen.
      else neem(gelezen.gasten.length ? gelezen : voegSamen(eigen ? f : BEGIN, gelezen));
    } catch (e) {
      setFout((e as Error).message);
    }
  };
  const neem = (g: Familie) => {
    zetFamilie(g);
    setNieuw(null);
    setGelukt(`${g.leden.length} familieleden ingelezen.`);
  };
  const voegBij = (g: Familie) => {
    try {
      const samen = voegSamen(f, g);
      const erbij = samen.leden.length - f.leden.length;
      zetFamilie(samen);
      setGelukt(`${erbij} toegevoegd, ${g.leden.length - erbij} gezichten bijgewerkt.`);
    } catch (e) {
      setFout((e as Error).message);
    }
    setNieuw(null);
  };
  const schrijf = () => bewaarBestand('familiezaak-familie.json', schrijfFamilie(f));

  const kijk = (l: Familielid) => <div key={l.id} className="foto" data-lid={l.id}><span className="plaat"><Avatar u={l.uiterlijk} /><i /><i /><i /><i /></span><span className="naam">{l.naam || 'Naamloos'}</span></div>;
  const portret = (l: Familielid) => (
    <button key={l.id} className={`foto ${l.doetMee ? '' : 'uit'}`} data-lid={l.id} onClick={() => open(l.id)}>
      <span className="plaat"><Avatar u={l.uiterlijk} /><i /><i /><i /><i /></span>
      <span className="naam">{l.naam.trim().replace(/^de /, '') || 'Naamloos'}</span>
      {!l.doetMee && <small>doet niet mee</small>}
    </button>
  );
  const naarStandaard = (tekst: string) => (
    <section>
      <h2>Standaardpersonages</h2>
      <p>{tekst}</p>
      <button className="knop rustig" onClick={() => zetStandaard(true)}>Speel met de standaardpersonages</button>
    </section>
  );
  return (
    <main className="thuis familie">
      <header><button className="terugknop" onClick={terug} aria-label="Terug naar het album">{ICOON.terug}</button><h1>De familie</h1></header>
      {!bewaard && <p role="alert" className="waarschuwing">Bewaren lukt niet op dit toestel. Maak hieronder een bestand voordat je de app sluit.</p>}
      {uitPakket ? (
        <>
          {([['A', korteKant(f.kanten.A)], ['B', korteKant(f.kanten.B)], [null, 'Vrienden']] as const).map(([kant, naam]) => {
            const wie = f.leden.filter((l) => l.kant === kant);
            return wie.length > 0 && <section key={naam} data-kant={kant ?? 'vrienden'}><h2>{naam}</h2><div className="muur">{wie.map(kijk)}</div></section>;
          })}
          <section>
            <h2>Familiepakket</h2>
            <p>Deze familie komt uit het familiepakket en wordt vanzelf bijgewerkt.</p>
            <div className="knoppen">
              <button className="knop rustig" onClick={() => setVraag('eigen')}>Maak een eigen versie</button>
              <button className="knop rustig" onClick={() => setVraag('weg')}>Haal de familie van dit toestel</button>
            </div>
          </section>
          {naarStandaard('Losse zaken gaan dan over de verzonnen familie. De zaak van vandaag blijft over jullie gaan.')}
        </>
      ) : pauze ? (
        <section>
          <p>Je speelt nu met de standaardpersonages. {pauze.leden.length ? `Jullie eigen familie, met ${pauze.leden.length} ${pauze.leden.length === 1 ? 'persoon' : 'personen'}, is bewaard.` : 'Waar je aan begonnen was, is bewaard.'}</p>
          <button className="knop groot" onClick={() => zetStandaard(false)}>Ga verder met jullie familie</button>
        </section>
      ) : !eigen ? (
        <section>
          <p>Je speelt nu met een verzonnen familie. Voer jullie eigen twee families in, dan komen zij in de zaken voor.</p>
          <button className="knop groot" onClick={() => zetFamilie(BEGIN)}>Begin met jullie familie</button>
          <button className="link" onClick={() => naar('/mee')}>Ik heb een familiecode</button>
        </section>
      ) : (
        <>
          {naarStandaard('Nog niet klaar, of geen zin om het af te maken? Speel dan met de verzonnen familie. Wat je hier hebt gemaakt, blijft bewaard.')}
          {(['A', 'B'] as const).map((kant) => (
            <section key={kant} data-kant={kant}>
              <label className="veld">
                <span>{kant === 'A' ? 'Eerste' : 'Tweede'} familie</span>
                <small>Zoals in de zin: “iemand van {f.kanten[kant] || '…'}”</small>
                <input value={f.kanten[kant]} maxLength={MAX.kant} onChange={(e) => zetFamilie({ ...f, kanten: { ...f.kanten, [kant]: schoon(e.target.value) } })} />
              </label>
              <div className="muur">
                {f.leden.filter((l) => l.kant === kant).map(portret)}
                <button className="foto erbij" onClick={() => voegToe(kant)}><span className="plaat"><b aria-hidden="true">+</b></span><span className="naam">Toevoegen</span><span className="onzichtbaar"> aan {korteKant(f.kanten[kant])}</span></button>
              </div>
            </section>
          ))}
          <section data-kant="vrienden">
            <h2>Vrienden</h2>
            <p>Zij horen bij geen van beide families, maar kunnen wel de dader of het slachtoffer zijn.</p>
            <div className="muur">
              {f.leden.filter((l) => l.vriend).map(portret)}
              <button className="foto erbij" onClick={() => voegToe(null)}><span className="plaat"><b aria-hidden="true">+</b></span><span className="naam">Toevoegen</span><span className="onzichtbaar"> aan vrienden</span></button>
            </div>
          </section>
          <section>
            <h2>Gastrollen</h2>
            <p>Zij vullen aan als er te weinig familie is. Een gast is nooit de dader of het slachtoffer.</p>
            <div className="muur">{f.gasten.map(portret)}</div>
          </section>
          <section>
            <h2>Dieren en spullen</h2>
            <p>{f.huisdieren.length} huisdieren en {f.voorwerpen.length} eigen voorwerpen.</p>
            <button className="knop rustig" onClick={spullen}>Dieren en spullen aanpassen</button>
          </section>
          <section>
            <h2>Feestzaken</h2>
            <p>{f.feesten.length ? `${f.feesten.length} ${f.feesten.length === 1 ? 'dag' : 'dagen'} in het jaar.` : 'Voor verjaardagen en andere feesten.'}</p>
            <button className="knop rustig" onClick={() => naar('/feesten')}>Feestzaken aanpassen</button>
          </section>
          <section>
            <h2>Samen spelen</h2>
            <p>Met een versleuteld familiepakket speelt iedereen met dezelfde familie en dezelfde zaak van vandaag.</p>
            <div className="knoppen">
              <button className="knop" onClick={() => naar('/pakket')}>Familiepakket en code</button>
              {heeftPakket && <button className="knop rustig" onClick={() => setVraag('pakket')}>Gebruik het familiepakket</button>}
            </div>
          </section>
        </>
      )}
      {!uitPakket && !pauze && <section>
        <h2>Bestand</h2>
        <p>De familie staat alleen op dit toestel. Met een bestand zet je haar over naar een ander toestel. Er staan namen in, dus deel het alleen met familie.</p>
        <div className="knoppen">
          {eigen && <button className="knop" onClick={schrijf}>Maak een bestand</button>}
          <button className="knop rustig" onClick={() => kiezer.current!.click()}>Lees een bestand</button>
          <input ref={kiezer} type="file" accept=".json,application/json" hidden onChange={(e) => { const b = e.target.files?.[0]; e.target.value = ''; if (b) void lees(b); }} />
        </div>
        {fout && <p role="alert" className="waarschuwing">{fout}</p>}
        {gelukt && <p role="status">{gelukt}</p>}
      </section>}
      {vraag === 'eigen' && (
        <Paneel titel="Eigen versie maken?" sluit={() => setVraag(null)}>
          <p>Je kunt de familie dan op dit toestel aanpassen. Losse zaken en feestzaken gebruiken jouw versie. De zaak van vandaag blijft uit het familiepakket komen.</p>
          <button className="knop" onClick={() => { setVraag(null); zetFamilie(f); }}>Maak een eigen versie</button>
        </Paneel>
      )}
      {vraag === 'pakket' && (
        <Paneel titel="Terug naar het familiepakket?" sluit={() => setVraag(null)}>
          <p>Jouw versie van de familie verdwijnt van dit toestel. Maak eerst een bestand als je haar wilt bewaren.</p>
          <button className="knop" onClick={() => { setVraag(null); stopEigen(); }}>Verwijder mijn versie</button>
        </Paneel>
      )}
      {vraag === 'weg' && (
        <Paneel titel="Familie van dit toestel halen?" sluit={() => setVraag(null)}>
          <p>Alle namen, gezichten en zaken met deze familie verdwijnen, ook je voortgang. Om weer mee te doen heb je de familiecode nodig.</p>
          <button className="knop" onClick={vergeet}>Haal de familie weg</button>
        </Paneel>
      )}
      <VasteGezichten />
      {nieuw && (
        <Paneel titel="Familie inlezen" sluit={() => setNieuw(null)}>
          <p>In het bestand staan {nieuw.leden.length} familieleden.</p>
          <button className="knop" onClick={() => voegBij(nieuw)}>Voeg toe aan de familie</button>
          <p>Wie er al is, houdt zijn gegevens en krijgt alleen het gezicht uit het bestand.</p>
          <button className="knop rustig" onClick={() => neem(nieuw)}>Vervang de familie</button>
          <p>De {f.leden.length} familieleden op dit toestel verdwijnen dan. Dit kun je niet ongedaan maken.</p>
        </Paneel>
      )}
    </main>
  );
}
