import { StrictMode, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './lettertypes.css';
import { DEMOFAMILIE } from './family/demo.ts';
import { actueel } from './family/bezetting.ts';
import type { Familie } from './family/model.ts';
import { CodeFout, geldigOp } from './family/pakket.ts';
import { bewaarFamilie, bewaarInstellingen, bewaarStandaard, bewaarLocaties, bewaarPakket, haalPakket, laad, laadFamilie, laadInstellingen, laadLocaties, laadPakket, laadStandaard, wisFamilie, wisFamiliezaken, type Instellingen, type Pakket } from './opslag/opslag.ts';
import { kaartVan, nieuwSpel, type Spel } from './spel/spel.ts';
import { UITLEGKAART, uitlegZaak } from './spel/uitleg.ts';
import { Album } from './ui/Album.tsx';
import { Familiescherm } from './ui/Familie.tsx';
import { Feesten } from './ui/Feesten.tsx';
import { CastGever, maakCast } from './ui/hulp.tsx';
import { Huis } from './ui/Huis.tsx';
import { Huizen } from './ui/Huizen.tsx';
import { voegLocaties, type EigenLocatie } from './scenes/eigen.ts';
import { Maken } from './ui/Maken.tsx';
import { Meedoen } from './ui/Meedoen.tsx';
import { Pakketscherm } from './ui/Pakketscherm.tsx';
import { Profiel } from './ui/Profiel.tsx';
import { Spullen } from './ui/Spullen.tsx';
import { Speelscherm } from './ui/Speelscherm.tsx';
import { Beheer } from './ui/Beheer.tsx';
import { Scorebord, Strijd } from './ui/Scorebord.tsx';
import { inWeek } from './spel/stand.ts';
import { datumVan } from './spel/datum.ts';
import { noteer, stuur, useBord, ververs, wisBord } from './opslag/scorebord.ts';
import type { Dagbron } from './ui/Vandaag.tsx';
import { werkBijAlsHetKan } from './bijwerken.ts';
import { blijfWakker } from './wakker.ts';
import './ui/stijl.css';

const ga = (hash: string) => { location.hash = hash; };

/** Leest het adres. Een familiecode of beheercode in de link gaat er meteen uit, zodat hij niet in beeld of in de geschiedenis blijft. */
function leesAdres() {
  const [, wat, code = ''] = /^#\/(mee|beheer)\/(.+)$/.exec(location.hash) ?? [];
  if (code) history.replaceState(null, '', `#/${wat}`);
  return { pad: location.hash.slice(2), code };
}
const begin = leesAdres();

function App() {
  const [{ pad, code }, setAdres] = useState(begin);
  const [spel, setSpel] = useState<Spel | null>(null);
  const [instellingen, setInstellingen] = useState(laadInstellingen);
  const [lokaal, setFamilie] = useState(laadFamilie);
  const [pakket, setPakket] = useState(laadPakket);
  const [melding, setMelding] = useState('');
  const bord = useBord();
  // Een eigen familie gaat voor, dan het pakket, en anders speel je met de demofamilie. Of als je daar zelf voor kiest.
  const [gekozen, setStandaard] = useState(laadStandaard);
  const zetStandaard = (aan: boolean) => { setStandaard(aan); bewaarStandaard(aan); };
  const uitPakket = pakket?.delen[0]?.familie;
  const standaard = gekozen && (lokaal.eigen || !!uitPakket);
  const eigen = lokaal.eigen && !standaard;
  const [huizen, setHuizen] = useState(laadLocaties);
  const basis = standaard ? DEMOFAMILIE : eigen ? lokaal.familie : uitPakket ?? lokaal.familie;
  const familie = useMemo(() => ({ ...basis, locaties: voegLocaties(basis.locaties, huizen) }), [basis, huizen]);
  const bron = eigen ? 'eigen' : uitPakket && !standaard ? 'pakket' : 'demo';
  const [bewaard, setBewaard] = useState(true);
  const zetFamilie = (f: Familie) => { zetStandaard(false); setFamilie({ familie: f, eigen: true }); setBewaard(bewaarFamilie(f)); };
  const zetHuizen = (l: EigenLocatie[]) => { setHuizen(l); setBewaard(bewaarLocaties(l)); };
  const zetHuis = (l: EigenLocatie) => zetHuizen(voegLocaties(huizen, [l]));
  const wisHuis = (id: string) => {
    zetHuizen(huizen.filter((l) => l.id !== id));
    // Een feestzaak in dit huis verhuist naar de tuin.
    if (eigen) zetFamilie({ ...familie, locaties: familie.locaties.filter((l) => l.id !== id), feesten: familie.feesten.map((x) => (x.locatie === id ? { ...x, locatie: 'tuin' } : x)) });
  };
  const zetPakket = (p: Pakket | null) => { setPakket(p); setMelding(''); return bewaarPakket(p); };
  const cast = useMemo(() => maakCast(actueel(spel?.bezetting, familie)), [spel, familie]);
  const kaart = useMemo(() => spel && spel.id !== 'uitleg' ? kaartVan(spel) : UITLEGKAART, [spel]);
  const zetInstellingen = (i: Instellingen) => { setInstellingen(i); bewaarInstellingen(i); };

  useEffect(() => {
    const f = () => setAdres(leesAdres());
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  useEffect(() => {
    let weg = false;
    setSpel(null);
    scrollTo(0, 0);
    if (pad === 'uitleg') setSpel(nieuwSpel(uitlegZaak(), 'mild', Date.now()));
    else if (pad.startsWith('zaak/')) void laad(decodeURIComponent(pad.slice(5))).then((s) => { if (!weg) s ? setSpel(s) : ga('/'); });
    return () => { weg = true; };
  }, [pad]);
  useEffect(() => { document.documentElement.classList.toggle('groot', instellingen.groteTekst); }, [instellingen.groteTekst]);

  // Scores die nog wachten gaan mee zodra het kan. Lukt het niet, dan proberen we het later weer.
  useEffect(() => {
    if (!pakket?.delen.length) return;
    const f = () => void (pad ? stuur(pakket) : ververs(pakket)).catch(() => undefined);
    f();
    addEventListener('online', f);
    return () => removeEventListener('online', f);
  }, [pad, pakket, bord.speler]);

  // Alleen in het album kijken of er iets nieuws is, zodat er tijdens het spelen niets verandert.
  useEffect(() => {
    if (pad) return;
    const kijk = () => {
      if (document.visibilityState !== 'visible') return;
      werkBijAlsHetKan();
      if (pakket?.delen.length) haalPakket(pakket).then((p) => { if (p !== pakket) zetPakket(p); }, (e) => { if (e instanceof CodeFout) setMelding('Er is een nieuw familiepakket met een andere code.'); });
    };
    kijk();
    document.addEventListener('visibilitychange', kijk);
    return () => document.removeEventListener('visibilitychange', kijk);
  }, [pad, pakket]);

  const bekend = useMemo(() => (bron === 'demo' && !standaard ? null : new Set([familie, lokaal.familie, ...(pakket?.delen ?? []).map((d) => d.familie)].flatMap((f) => [...f.leden, ...f.gasten]).map((l) => l.id))), [bron, standaard, familie, lokaal, pakket]);
  const bronVan = (p: Pakket | null): Dagbron => (datum) => geldigOp(p?.delen ?? [], datum) ?? { familie, versie: bron };
  const dagbron = bronVan(pakket);
  /** Net voor de zaak van vandaag: eerst zeker weten dat dit het nieuwste pakket is. Zonder verbinding niet te lang wachten. */
  const versteBron = async () => {
    if (!pakket?.delen.length) return dagbron;
    const p = await Promise.race([haalPakket(pakket).catch(() => pakket), new Promise<Pakket>((klaar) => setTimeout(klaar, 5000, pakket))]);
    if (p !== pakket) zetPakket(p);
    return bronVan(p);
  };

  const bordje = uitPakket && (
    <section>
      <h2>Scorebord</h2>
      {bord.stand && <Strijd week={inWeek(bord.stand.scores, datumVan(Date.now()))} familie={uitPakket} />}
      <button className="knop rustig" onClick={() => ga('/scorebord')}>{bord.speler ? 'Bekijk het scorebord' : 'Doe mee op het scorebord'}</button>
    </section>
  );

  const uitleg = pad === 'uitleg';
  if (!pad) return <Album familie={familie} bron={bron} dagbron={dagbron} versteBron={versteBron} bekend={bekend} melding={melding} bord={bordje} naarMeedoen={() => ga('/mee')} naarFamilie={() => ga('/familie')} speelStandaard={() => zetStandaard(true)} naarMaken={() => ga('/maken')} open={(id) => ga(`/zaak/${encodeURIComponent(id)}`)} uitleg={() => ga('/uitleg')} instellingen={instellingen} zetInstellingen={zetInstellingen} />;
  const familieProps = { familie, eigen, zetFamilie, bewaard };
  if (pad === 'maken') return <Maken familie={familie} open={(id) => ga(`/zaak/${encodeURIComponent(id)}`)} naarHuizen={() => ga('/huizen')} terug={() => ga('/')} />;
  const huis = pad.startsWith('huis/') && familie.locaties.find((l) => l.id === pad.slice(5));
  if (huis) return <Huis key={huis.id} huis={huis} zet={zetHuis} bewaard={bewaard} terug={() => ga('/huizen')} />;
  if (pad === 'huizen' || pad.startsWith('huis/')) return <Huizen familie={familie} magWeg={(id) => eigen || huizen.some((l) => l.id === id)} zet={zetHuis} wis={wisHuis} open={(id) => ga(`/huis/${id}`)} terug={() => ga('/')} />;
  if (pad === 'mee') return <Meedoen key={code} uitLink={code} pakket={pakket} eigen={lokaal.eigen} zetPakket={(p) => { zetStandaard(false); return zetPakket(p); }} terug={() => ga('/')} />;
  if (pad === 'scorebord') return <Scorebord pakket={pakket} terug={() => ga('/')} naarMeedoen={() => ga('/mee')} naarBeheer={() => ga('/beheer')} />;
  if (pad === 'beheer') return <Beheer key={code} uitLink={code} familie={uitPakket} terug={() => ga('/scorebord')} />;
  if (pad === 'pakket' && eigen) return <Pakketscherm familie={familie} pakket={pakket} zetPakket={zetPakket} terug={() => ga('/familie')} />;
  if (pad === 'feesten' && eigen) return <Feesten familie={familie} zetFamilie={zetFamilie} terug={() => ga('/familie')} />;
  if (pad === 'spullen' && eigen) return <Spullen {...familieProps} terug={() => ga('/familie')} />;
  if (['spullen', 'feesten', 'pakket', 'familie'].includes(pad) || (pad.startsWith('familie/') && !(eigen && [...familie.leden, ...familie.gasten].some((l) => l.id === pad.slice(8)))))
    return <Familiescherm {...familieProps} uitPakket={bron === 'pakket'} heeftPakket={!!pakket?.delen.length} pauze={standaard ? (lokaal.eigen ? lokaal.familie : uitPakket!) : null} zetStandaard={(aan) => { zetStandaard(aan); scrollTo(0, 0); }} naar={ga} stopEigen={() => { wisFamilie(); setFamilie(laadFamilie()); }} vergeet={() => { zetPakket(null); wisBord(); void wisFamiliezaken().then(() => ga('/')); }} open={(id) => ga(`/familie/${id}`)} spullen={() => ga('/spullen')} terug={() => ga('/')} />;
  if (pad.startsWith('familie/')) return <Profiel key={pad} {...familieProps} id={pad.slice(8)} terug={() => ga('/familie')} />;
  if (!spel) return <main className="scherm album" aria-busy="true" />;
  return (
    <CastGever value={cast}><Speelscherm
      key={spel.id} begin={spel} kaart={uitleg ? UITLEGKAART : kaart} uitleg={uitleg} instellingen={instellingen} zetInstellingen={zetInstellingen}
      opKlaar={(s) => { if (noteer(s, Date.now())) void stuur(pakket).catch(() => undefined); }} naarScorebord={() => ga('/scorebord')}
      terug={() => { if (uitleg) zetInstellingen({ ...instellingen, uitlegGezien: true }); ga('/'); }}
    /></CastGever>
  );
}
blijfWakker();
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
