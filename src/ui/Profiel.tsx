import { useState } from 'react';
import { MAX, schoon } from '../family/bestand.ts';
import { korteKant, type Familie, type Familielid } from '../family/model.ts';
import { kenmerkenVan, type Uitdrukking } from '../family/uiterlijk.ts';
import { useBord, wisSpeler } from '../opslag/scorebord.ts';
import { hoofdletter, kenmerkTekst } from '../text/aanwijzingen.ts';
import { Avatarmaker } from './Avatarmaker.tsx';
import type { FamilieProps } from './Familie.tsx';
import { ICOON, Paneel } from './hulp.tsx';
import { Avatar } from './tekening/Avatar.tsx';

const STANDEN: [Uitdrukking, string][] = [['neutraal', 'Gewoon'], ['verdacht', 'Verdacht'], ['betrapt', 'Betrapt'], ['slachtoffer', 'Slachtoffer']];

export function Profiel({ id, familie: f, zetFamilie, bewaard, terug }: FamilieProps & { id: string; terug: () => void }) {
  const l = [...f.leden, ...f.gasten].find((x) => x.id === id);
  const [blad, setBlad] = useState<'gezicht' | 'gegevens'>(l?.naam ? 'gezicht' : 'gegevens');
  const [stand, setStand] = useState<Uitdrukking>('neutraal');
  const [weg, setWeg] = useState(false);
  const { beheer } = useBord();
  const [fout, setFout] = useState('');
  if (!l) return null;
  const gast = l.kant === null && !l.vriend;

  const pas = (d: Partial<Familielid>) => {
    const vervang = (x: Familielid) => {
      if (x.id !== id) return x;
      const y = { ...x, ...d };
      return { ...y, kenmerken: kenmerkenVan(y.uiterlijk) };
    };
    zetFamilie({ ...f, leden: f.leden.map(vervang), gasten: f.gasten.map(vervang) } satisfies Familie);
  };
  const dubbel = [...f.leden, ...f.gasten].some((x) => x.id !== id && l.naam.trim() && x.naam.trim().toLowerCase() === l.naam.trim().toLowerCase());
  const naam = l.naam.trim();

  const veld = (k: 'naam' | 'bijnaam' | 'beroep', label: string, hint?: string) => (
    <label className="veld"><span>{label}</span>{hint && <small>{hint}</small>}<input value={l[k]} maxLength={MAX[k]} autoComplete="off" onChange={(e) => pas({ [k]: schoon(e.target.value) })} /></label>
  );
  const lang = (k: 'motief' | 'bekentenis' | 'laatsteWoorden', label: string, hint: string) => (
    <label className="veld"><span>{label}</span><small>{hint}</small><textarea rows={3} value={l[k]} maxLength={MAX.tekst} onChange={(e) => pas({ [k]: schoon(e.target.value) })} /></label>
  );
  const schakel = (k: 'doetMee' | 'magDader' | 'magSlachtoffer', label: string) => (
    <label><span><b>{label}</b></span><input type="checkbox" role="switch" checked={l[k]} disabled={k !== 'doetMee' && !l.doetMee} onChange={(e) => pas({ [k]: e.target.checked })} /></label>
  );
  const keuze = <T extends string>(label: string, opties: [T, string][], nu: T, zet: (x: T) => void) => (
    <div className="veld" role="group" aria-label={label}><span>{label}</span><div className="keuzes">{opties.map(([k, t]) => <button key={k} aria-pressed={k === nu} onClick={() => zet(k)}>{t}</button>)}</div></div>
  );

  /** Met beheer verdwijnen eerst de scores op de server. Lukt dat niet, dan blijft de persoon nog staan. */
  const verwijder = async () => {
    try {
      if (beheer) await wisSpeler(id);
    } catch (e) {
      return setFout(`${(e as Error).message} Er is nog niets verwijderd.`);
    }
    terug();
    zetFamilie({ ...f, leden: f.leden.filter((x) => x.id !== id), feesten: f.feesten.map((x) => (x.voor === id ? { ...x, voor: '' } : x)) });
  };
  return (
    <main className="thuis profiel">
      <header><button className="terugknop" onClick={terug} aria-label="Terug naar de familie">{ICOON.terug}</button><h1>{hoofdletter(naam) || (l.vriend ? 'Nieuwe vriend' : 'Nieuw familielid')}</h1></header>
      {!bewaard && <p role="alert" className="waarschuwing">Bewaren lukt niet op dit toestel.</p>}
      <div className="portret">
        <span className="plaat"><Avatar u={l.uiterlijk} stand={stand} /></span>
        <div className="standen" role="group" aria-label="Uitdrukking bekijken">
          {STANDEN.map(([s, t]) => <button key={s} aria-pressed={s === stand} onClick={() => setStand(s)}><Avatar u={l.uiterlijk} stand={s} dichtbij /><span>{t}</span></button>)}
        </div>
      </div>
      <div className="toon tabs" role="group" aria-label="Onderdeel">
        <button aria-pressed={blad === 'gezicht'} onClick={() => setBlad('gezicht')}>Gezicht</button>
        <button aria-pressed={blad === 'gegevens'} onClick={() => setBlad('gegevens')}>Gegevens</button>
      </div>
      {blad === 'gezicht' ? (
        <Avatarmaker u={l.uiterlijk} zet={(uiterlijk) => pas({ uiterlijk })} familie={f} id={id} />
      ) : (
        <div className="formulier">
          {veld('naam', 'Naam')}
          {dubbel && <p role="alert" className="waarschuwing">Er is al iemand met deze naam. In aanwijzingen zie je dan niet wie er bedoeld wordt.</p>}
          {!gast && keuze('Hoort bij', [['A', korteKant(f.kanten.A) || 'Eerste'], ['B', korteKant(f.kanten.B) || 'Tweede'], ['vriend', 'Vrienden']], l.kant ?? 'vriend', (k) => pas(k === 'vriend' ? { kant: null, vriend: true } : { kant: k, vriend: undefined }))}
          {keuze('Aanspreekvorm', [['hij', 'Hij'], ['zij', 'Zij'], ['naam', 'Alleen de naam']], l.aanspreekvorm, (aanspreekvorm) => pas({ aanspreekvorm }))}
          <div className="instellingen">
            {schakel('doetMee', 'Doet mee in zaken')}
            {!gast && schakel('magDader', 'Mag de dader zijn')}
            {!gast && schakel('magSlachtoffer', 'Mag het slachtoffer zijn')}
          </div>
          <p className="klein">In aanwijzingen: {l.kenmerken.length ? l.kenmerken.map(kenmerkTekst).join(', ') : 'geen opvallend kenmerk'}. Dit volgt vanzelf uit het gezicht.</p>
          {!gast && (
            <>
              <h2>Voor het verhaal</h2>
              <p className="klein">Laat je iets leeg, dan gebruikt de app een neutrale tekst.</p>
              {veld('bijnaam', 'Bijnaam')}
              {veld('beroep', 'Beroep in het spel')}
              {lang('motief', 'Motief', 'Bij een moordzaak, als deze persoon de dader is.')}
              {lang('bekentenis', 'Bekentenis', 'Wat de dader zegt bij de onthulling.')}
              {lang('laatsteWoorden', 'Laatste woorden', 'Bij een moordzaak, als deze persoon het slachtoffer is.')}
              <button className="knop rustig" onClick={() => setWeg(true)}>Verwijder {naam || 'deze persoon'}</button>
            </>
          )}
        </div>
      )}
      {weg && (
        <Paneel titel={`${hoofdletter(naam) || 'Deze persoon'} verwijderen?`} sluit={() => setWeg(false)}>
          <p>Het gezicht en alle teksten verdwijnen van dit toestel. Dit kun je niet ongedaan maken. In oude zaken staat dan “Iemand”, zonder het gezicht en zonder zelfgeschreven titel of slot.</p>
          <p>Deel je een familiepakket? Zet dan een nieuw pakket op de site, want in het oude staat deze persoon nog. {beheer ? 'De scores op het scorebord verdwijnen meteen.' : 'Scores haal je weg met de beheercode.'}</p>
          <button className="knop" onClick={() => void verwijder()}>Verwijder</button>
          {fout && <p role="alert" className="waarschuwing">{fout}</p>}
        </Paneel>
      )}
    </main>
  );
}
