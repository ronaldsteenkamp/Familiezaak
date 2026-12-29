import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { maakHint, type Hint } from '../engine/hint.ts';
import type { Kaart } from '../engine/model.ts';
import { kleedVoor } from '../family/zwemkleding.ts';
import type { Instellingen } from '../opslag/opslag.ts';
import { bewaar } from '../opslag/opslag.ts';
import {
  autoKruisjes, doe, gum, heeftFout, iedereenStaat, isUitgewerkt, kanStaan, kruis, notitie, notitiesOp, ongedaan, opnieuw, plaats, tijdTekst, wieStaatOp, type Spel,
} from '../spel/spel.ts';
import { benoem, hoofdletter, kenmerkTekst, metWindstreek, SLACHTOFFERZIN, zin } from '../text/aanwijzingen.ts';
import { hintWaarom } from '../text/hints.ts';
import { soortOp } from '../engine/rules.ts';
import { Begin } from './Begin.tsx';
import { Bord, licht } from './Bord.tsx';
import { ICOON, Paneel, spelVerhaal, useCast, Vet } from './hulp.tsx';
import { InstellingenLijst } from './Instellingen.tsx';
import { Onthulling } from './Onthulling.tsx';
import { Avatar } from './tekening/Avatar.tsx';
import { Uitlegger } from './Uitlegger.tsx';

type Gereedschap = 'potlood' | 'plaatsen' | 'kruis' | 'gum';
type Open = null | 'menu' | 'alle' | 'beschuldig' | 'opnieuw';

export function Speelscherm({ begin, kaart, instellingen, zetInstellingen, terug, uitleg, opKlaar, naarScorebord }: {
  begin: Spel; kaart: Kaart; instellingen: Instellingen; zetInstellingen: (i: Instellingen) => void; terug: () => void; uitleg: boolean; opKlaar: (s: Spel) => void; naarScorebord: () => void;
}) {
  const { lid, namen, kort } = useCast();
  const [spel, setSpel] = useState(begin);
  const [gekozen, kies] = useState<string | null>(null);
  const [gereedschap, setGereedschap] = useState<Gereedschap>('potlood');
  const [open, setOpen] = useState<Open>(null);
  const [melding, setMelding] = useState<{ tekst: string; nr: number } | null>(null);
  const [hint, setHint] = useState<Hint | null>(null);
  /** Dezelfde hint nog eens bekijken telt niet opnieuw. */
  const gehad = useRef('');
  const [doel, setDoel] = useState<number | null>(null);
  const [bewaren, setBewaren] = useState(true);
  const [onthul, setOnthul] = useState(begin.klaar);
  // Het verhaal komt eerst, en staat daarna in het menu.
  const [leest, setLeest] = useState(!uitleg && !begin.klaar && !begin.seconden && !begin.vorige.length);
  const staatStil = useRef(leest);
  staatStil.current = leest;

  const { zaak, bord } = spel;
  const n = kaart.n;
  const richten = n >= 10;
  const v = useMemo(() => spelVerhaal(begin, namen, lid), [begin, namen, lid]);
  const puzzel = useMemo(() => ({ kaart, spelers: zaak.spelers, slachtoffer: zaak.slachtoffer, aanwijzingen: zaak.aanwijzingen }), [kaart, zaak]);
  // Het slachtoffer achteraan, zoals in een dossier.
  const personen = useMemo(() => [...zaak.spelers].sort((a, b) => Number(a.id === zaak.slachtoffer) - Number(b.id === zaak.slachtoffer)), [zaak]);
  const algemeen = zaak.aanwijzingen.flatMap((a, i) => (a.wie === null ? [i] : []));
  const allesStaat = iedereenStaat(spel);

  // Bewaren na elke zet; de tijd om de paar seconden en bij het wegklikken.
  const nu = useRef(spel);
  nu.current = spel;
  const sla = useCallback(() => void bewaar(nu.current).then(setBewaren), []);
  useEffect(sla, [sla, spel.bord, spel.afgevinkt, spel.hints, spel.fouten, spel.klaar, leest]);
  useEffect(() => {
    const tik = setInterval(() => {
      if (document.visibilityState !== 'visible' || nu.current.klaar || staatStil.current) return;
      setSpel((s) => ({ ...s, seconden: s.seconden + 1 }));
      if (nu.current.seconden % 5 === 4) sla();
    }, 1000);
    const weg = () => document.visibilityState === 'hidden' && sla();
    document.addEventListener('visibilitychange', weg);
    return () => {
      clearInterval(tik);
      document.removeEventListener('visibilitychange', weg);
      sla();
    };
  }, [sla]);

  const zeg = (tekst: string) => setMelding((m) => ({ tekst, nr: (m?.nr ?? 0) + 1 }));
  useEffect(() => {
    if (!melding) return;
    const t = setTimeout(() => setMelding(null), 3200);
    return () => clearTimeout(t);
  }, [melding]);

  // Staat er iemand bij of af, dan klopt de uitleg niet meer.
  useEffect(() => setHint(null), [bord.plaatsen]);

  const zet = (b: typeof bord) => setSpel((s) => doe(s, b));
  const opVakje = (cel: number, plaatsen: boolean) => {
    if (gereedschap === 'gum') return zet(gum(bord, cel));
    if (!kanStaan(kaart, cel)) {
      const s = benoem(kaart, soortOp(kaart, cel)!);
      return zeg(`Hier staat ${s.lidwoord ? `${s.lidwoord} ` : ''}${s.naam}, dus geen persoon.`);
    }
    if (gereedschap === 'kruis') return zet(kruis(bord, cel));
    const daar = wieStaatOp(bord, cel);
    if (daar && !plaatsen) return kies(daar);
    if (!gekozen) return daar ? kies(daar) : zeg('Kies eerst iemand uit het album.');
    if (plaatsen) {
      navigator.vibrate?.(12);
      return zet(plaats(bord, gekozen, cel));
    }
    if (bord.plaatsen[gekozen] !== undefined) return zeg(`${hoofdletter(namen.persoon(gekozen))} staat al op het bord.`);
    if (autoKruisjes(bord, n).has(cel)) return zeg('In deze rij of kolom staat al iemand.');
    zet(notitie(bord, gekozen, cel));
  };
  const tikPlaatst = richten ? gereedschap === 'plaatsen' : instellingen.tikPlaatst;

  const vraagHint = () => {
    if (allesStaat || heeftFout(spel)) {
      if (heeftFout(spel)) return zeg('Er klopt nog iets niet op het bord. Haal dat eerst weg.');
      return zeg('Iedereen staat goed. Wijs de dader aan.');
    }
    const h = maakHint(puzzel, bord.plaatsen);
    if (!h) return zeg('Geen hint gevonden.');
    setHint(h);
    const deze = JSON.stringify(bord.plaatsen);
    if (gehad.current === deze) return;
    gehad.current = deze;
    setSpel((s) => ({ ...s, hints: s.hints + 1 }));
  };
  const controleer = () => {
    if (!Object.keys(bord.plaatsen).length && !bord.kruisjes.length) return zeg('Er staat nog niemand op het bord.');
    if (!heeftFout(spel)) return zeg('Tot nu toe klopt alles.');
    setSpel((s) => ({ ...s, fouten: s.fouten + 1 }));
    zeg('Er klopt iets niet.');
  };
  const beschuldig = (id: string) => {
    setOpen(null);
    if (heeftFout(spel)) {
      setSpel((s) => ({ ...s, fouten: s.fouten + 1 }));
      return zeg('Het bewijs klopt niet: er staat iemand verkeerd.');
    }
    if (id !== zaak.dader) {
      setSpel((s) => ({ ...s, fouten: s.fouten + 1 }));
      return zeg(`${hoofdletter(namen.persoon(id))} was het niet. Wie was alleen met ${namen.persoon(zaak.slachtoffer)}?`);
    }
    opKlaar({ ...nu.current, klaar: true });
    setSpel((s) => ({ ...s, klaar: true }));
    setOnthul(true);
  };
  // Eén seconde telt als begonnen: daarna opent de zaak meteen op het bord.
  const opHetBord = () => { setSpel((s) => ({ ...s, seconden: Math.max(1, s.seconden) })); setLeest(false); };
  const vink = (i: number) => setSpel((s) => ({ ...s, afgevinkt: s.afgevinkt.includes(i) ? s.afgevinkt.filter((x) => x !== i) : [...s.afgevinkt, i] }));

  const vanPersoon = (id: string) => zaak.aanwijzingen.flatMap((a, i) => (a.wie === id ? [i] : []));
  // Alleen een hint licht iets op: waar de gebruikte aanwijzingen over gaan, nooit het vakje zelf.
  const l = useMemo(() => licht(kaart, hint ? hint.puzzel.aanwijzingen.map((a) => a.feit) : []), [kaart, hint]);
  const wijs = useMemo(() => {
    const lijn = hint?.lijn;
    return lijn && new Set(Array.from({ length: n }, (_, i) => (lijn.as === 'rij' ? lijn.welke * n + i : i * n + lijn.welke)));
  }, [hint, n]);

  // Gewone functies en geen componenten: anders bouwt React ze bij elke seconde van de klok opnieuw op.
  const gezicht = (id: string) => kleedVoor(kaart, id, lid(id).uiterlijk, bord.plaatsen[id]);
  const geplaatst = (id: string | null) => id !== null && bord.plaatsen[id] !== undefined;
  const zinKnop = (i: number) => {
    const a = zaak.aanwijzingen[i]!;
    // Uitgewerkte aanwijzingen zijn vanzelf doorgestreept.
    const vast = isUitgewerkt(kaart, zaak, bord.plaatsen, a);
    const af = vast || spel.afgevinkt.includes(i);
    return (
      <button key={i} className={`zin ${af ? 'af' : ''}`} aria-pressed={af} disabled={vast} title={vast ? undefined : 'Tik om af te vinken'} onClick={() => vink(i)}>
        <i aria-hidden="true">{ICOON.vink}</i><span><Vet t={zin(kaart, a.feit, namen)} /></span>
      </button>
    );
  };
  const slachtofferzin = <p className={geplaatst(zaak.slachtoffer) ? 'af' : ''}><Vet t={SLACHTOFFERZIN} /></p>;
  const over = (id: string) => {
    const p = lid(id);
    const kenmerken = p.kenmerken.map(kenmerkTekst).join(', ');
    return (
      <span className="over">
        {p.kant && <span className={`kant kant-${p.kant}`}>{kort(p.kant)}</span>}
        {!p.kant && <span>{p.vriend ? 'vriend' : 'gast'}</span>}
        {kenmerken && <span> · {kenmerken}</span>}
        {id === zaak.slachtoffer && <span> · slachtoffer</span>}
      </span>
    );
  };
  const vanVel = spel.klaar ? 'dicht' : allesStaat ? 'compleet' : gekozen ?? 'zaak';
  const vel = (id: string, inhoud: ReactNode, klasse = '') => <div key={id} className={`vel ${klasse} ${id === vanVel ? 'aan' : ''}`}>{inhoud}</div>;
  const persoon = gekozen && gekozen !== 'algemeen' ? gekozen : null;
  const tegels = personen.length + (algemeen.length ? 1 : 0);
  const kolommen = tegels === 4 ? 4 : tegels <= 6 ? 3 : tegels <= 8 ? 4 : tegels <= 10 ? 5 : 6;

  if (onthul) return <Onthulling spel={spel} verhaal={v} terug={terug} naarScorebord={naarScorebord} bekijk={() => setOnthul(false)} />;
  if (leest) return <Begin spel={spel} verhaal={v} terug={terug} start={opHetBord} alBezig={spel.seconden > 0} />;

  const knop = ({ naam, icoon, aan, doe: actie, uit }: { naam: string; icoon: ReactNode; aan?: boolean; doe: () => void; uit?: boolean }) => (
    <button key={naam} onClick={actie} aria-pressed={aan} disabled={uit}>{icoon}<span>{naam}</span></button>
  );
  const wissel = (g: Gereedschap) => setGereedschap((x) => (x === g ? 'potlood' : g));

  return (
    <main className={`scherm album n${n}`}>
      <header>
        {richten && doel !== null ? (
          <div className="richtbalk">
            <b>Rij {Math.floor(doel / n) + 1}, kolom {(doel % n) + 1}</b>
            <span>{hoofdletter(kaart.kamers[kaart.kamerVan[doel]!]!.naam)}{soortOp(kaart, doel) && `, ${benoem(kaart, soortOp(kaart, doel)!).naam}`}</span>
            <span className="richt-wie">{(wieStaatOp(bord, doel) ? [wieStaatOp(bord, doel)!] : notitiesOp(bord, doel)).map((p) => <Avatar key={p} u={lid(p).uiterlijk} klein />)}</span>
          </div>
        ) : (
          <>
            <button onClick={terug} aria-label="Terug naar het album">{ICOON.terug}</button>
            <h1>{uitleg ? 'Zo werkt het' : v.titel}</h1>
            <span className="tijd" aria-label="Speeltijd">{tijdTekst(spel.seconden)}</span>
            <button onClick={() => setOpen('menu')} aria-label="Menu">{ICOON.menu}</button>
          </>
        )}
      </header>

      <Bord
        kaart={kaart} bord={bord} licht={l} wijs={wijs} richten={richten}
        opRicht={setDoel} opTik={(c) => opVakje(c, tikPlaatst)} opLang={(c) => opVakje(c, !tikPlaatst)}
      />

      <nav className="gereedschap" aria-label="Gereedschap">
        {richten && knop({ naam: gereedschap === 'plaatsen' ? 'Plaatsen' : 'Potlood', icoon: gereedschap === 'plaatsen' ? ICOON.persoon : ICOON.potlood, aan: gereedschap === 'potlood' || gereedschap === 'plaatsen', doe: () => setGereedschap((g) => (g === 'potlood' ? 'plaatsen' : 'potlood')) })}
        {knop({ naam: 'Kruisje', icoon: ICOON.kruis, aan: gereedschap === 'kruis', doe: () => wissel('kruis') })}
        {knop({ naam: 'Gum', icoon: ICOON.gum, aan: gereedschap === 'gum', doe: () => wissel('gum') })}
        {knop({ naam: 'Terug', icoon: ICOON.ongedaan, uit: !spel.vorige.length || spel.klaar, doe: () => setSpel(ongedaan) })}
        {knop({ naam: 'Hint', icoon: ICOON.hint, uit: spel.klaar, doe: vraagHint })}
        {knop({ naam: 'Controleer', icoon: ICOON.vink, uit: spel.klaar, doe: controleer })}
      </nav>

      <section className="blad">
        {uitleg && !spel.klaar && <Uitlegger spel={spel} gekozen={persoon} puzzel={puzzel} tikPlaatst={instellingen.tikPlaatst} />}
        <div className="strook">
          {vel('dicht', <><p>Deze zaak is gesloten.</p><button className="knop" onClick={() => setOnthul(true)}>Bekijk de onthulling</button></>, 'klaarstrook')}
          {vel('compleet', <><p>Iedereen staat op het bord.</p><button className="knop" onClick={() => setOpen('beschuldig')}>Beschuldig de dader</button></>, 'klaarstrook')}
          {vel('zaak', uitleg ? <p>Kies iemand uit het album.</p> : <><div className="wie"><strong>De zaak</strong></div><p>{v.inleiding}</p></>)}
          {personen.map((p) => vel(p.id, <>
            <div className="wie"><strong>{hoofdletter(namen.persoon(p.id))}</strong>{over(p.id)}</div>
            {p.id === zaak.slachtoffer && slachtofferzin}
            {vanPersoon(p.id).map(zinKnop)}
          </>))}
          {algemeen.length > 0 && vel('algemeen', <><div className="wie"><strong>Voor iedereen</strong></div>{algemeen.map(zinKnop)}</>)}
          {!spel.klaar && !allesStaat && <button className="alle" onClick={() => setOpen('alle')}>Alle</button>}
        </div>
        <div className="fotos" style={{ gridTemplateColumns: `repeat(${kolommen}, 1fr)` }}>
          {personen.map((p) => (
            <button key={p.id} className="foto" data-wie={p.id} aria-pressed={p.id === gekozen} onClick={() => kies(p.id === gekozen ? null : p.id)}>
              <span className="plaat">
                <Avatar u={gezicht(p.id)} stand={p.id === zaak.slachtoffer ? 'slachtoffer' : p.id === gekozen ? 'verdacht' : 'neutraal'} dichtbij={kolommen > 4} />
                <i /><i /><i /><i />
                {bord.plaatsen[p.id] !== undefined && <em aria-label="staat op het bord">{ICOON.vink}</em>}
              </span>
              <span className="naam">{namen.persoon(p.id).replace(/^de /, '')}</span>
            </button>
          ))}
          {algemeen.length > 0 && (
            <button className="foto" aria-pressed={gekozen === 'algemeen'} onClick={() => kies(gekozen === 'algemeen' ? null : 'algemeen')}>
              <span className="plaat briefje"><span>!</span></span><span className="naam">Iedereen</span>
            </button>
          )}
        </div>
      </section>

      <div className="melding" role="status">{melding ? <span key={melding.nr}>{melding.tekst}</span> : !bewaren && <span>Bewaren lukt niet op dit toestel. Sluit de app niet af.</span>}</div>

      {hint && (
        <div className="hintkaart" role="dialog" aria-label="Hint">
          <div className="paneel-kop"><h2>Hint</h2><button onClick={() => setHint(null)} aria-label="Hint sluiten">{ICOON.kruis}</button></div>
          <ul>{hintWaarom(hint, namen, geplaatst).map((r) => <li key={r}><Vet t={r} /></li>)}</ul>
        </div>
      )}

      {open === 'alle' && (
        <Paneel titel="Alle aanwijzingen" sluit={() => setOpen(null)}>
          <p className="klein">Tik op een zin om hem af te vinken.{zaak.aanwijzingen.some((a) => metWindstreek(a.feit)) && ' Het noorden is boven.'}</p>
          <ul className="lijst">
            {personen.map((p) => (
              <li key={p.id}>
                <button className="mini" aria-label={`Kies ${namen.persoon(p.id)}`} onClick={() => { kies(p.id); setOpen(null); }}><Avatar u={gezicht(p.id)} dichtbij /></button>
                <div><strong>{hoofdletter(namen.persoon(p.id))}</strong> {over(p.id)}{p.id === zaak.slachtoffer ? slachtofferzin : vanPersoon(p.id).map((i) => zinKnop(i))}</div>
              </li>
            ))}
            {algemeen.length > 0 && <li><span className="mini briefje">!</span><div><strong>Voor iedereen</strong>{algemeen.map((i) => zinKnop(i))}</div></li>}
          </ul>
        </Paneel>
      )}
      {open === 'beschuldig' && (
        <Paneel titel={v.vraag} sluit={() => setOpen(null)}>
          <div className="fotos kies">
            {personen.filter((p) => p.id !== zaak.slachtoffer).map((p) => (
              <button key={p.id} className="foto" data-dader={p.id} onClick={() => beschuldig(p.id)}>
                <span className="plaat"><Avatar u={gezicht(p.id)} stand="verdacht" /></span><span className="naam">{namen.persoon(p.id).replace(/^de /, '')}</span>
              </button>
            ))}
          </div>
        </Paneel>
      )}
      {open === 'menu' && (
        <Paneel titel="Menu" sluit={() => setOpen(null)}>
          {!uitleg && <button className="knop rustig" onClick={() => { setOpen(null); setLeest(true); }}>Lees het verhaal</button>}
          <InstellingenLijst i={instellingen} zet={zetInstellingen} />
          {!spel.klaar && <button className="knop rustig" onClick={() => setOpen('opnieuw')}>Begin deze zaak opnieuw</button>}
          <details><summary>De spelregels</summary><Regels /></details>
        </Paneel>
      )}
      {open === 'opnieuw' && (
        <Paneel titel="Opnieuw beginnen?" sluit={() => setOpen(null)}>
          <p>Het bord wordt leeg. De tijd en je hints blijven staan.</p>
          <button className="knop" onClick={() => { setSpel(opnieuw); setOpen(null); }}>Maak het bord leeg</button>
        </Paneel>
      )}
    </main>
  );
}

export const Regels = () => (
  <ul className="regels">
    <li>In elke <b>rij</b> en elke <b>kolom</b> staat precies één persoon.</li>
    <li>Alle aanwijzingen zijn waar, ook die van de dader.</li>
    <li>De dader is de enige andere persoon in de kamer van het slachtoffer.</li>
    <li><b>Direct naast</b> is links, rechts, boven of onder, in dezelfde kamer. Schuin of door een muur telt niet.</li>
    <li>Op een stoel, bed of kleed kan iemand staan, zitten of liggen. Op een tafel of plant niet.</li>
    <li>Het <b>noorden</b> is boven, het <b>westen</b> links. <b>Noordelijker</b> is in een hogere rij; de kolom maakt dan niet uit.</li>
    <li><b>Ten noordwesten van</b> iemand is hoger én verder naar links. Hoe ver maakt niet uit.</li>
    <li>Een <b>hoek</b> heeft muren aan twee aangrenzende kanten.</li>
    <li>Bij "iemand met een bril" of "iemand van een familie" telt de persoon zelf niet mee.</li>
  </ul>
);
