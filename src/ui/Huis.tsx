import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { schoon, schrijfLocatie } from '../family/bestand.ts';
import { DINGEN, dingOp, foutenIn, GRENS, gum, KAMERS, naarKaart, nieuwKamerId, pastGat, splits, vanzelfOpen, verf, verwijderKamer, VLOEREN, zetDing, zetGat, zetKamers, type EigenKamer, type EigenLocatie, type Gat, type VloerId } from '../scenes/eigen.ts';
import { advies, isGoed, PROEVEN, tips, type Keuring } from '../scenes/keuring.ts';
import { voorwerpSoort } from '../scenes/voorwerpen.ts';
import { hoofdletter, inKamer } from '../text/aanwijzingen.ts';
import { Plattegrond, RAND } from './Bord.tsx';
import { ICOON, Paneel, Vet } from './hulp.tsx';
import { bewaarBestand } from './Pakketscherm.tsx';
import { Tekening } from './Spullen.tsx';
import { vloerVan } from './tekening/Vloeren.tsx';

type Stand = 'kamers' | 'spullen' | 'deur' | 'raam' | 'gum';
const STANDEN: readonly (readonly [Stand, string])[] = [['kamers', 'Kamers'], ['spullen', 'Spullen'], ['deur', 'Deuren'], ['raam', 'Ramen'], ['gum', 'Gum']];
const VLOERNAAM: Record<VloerId, string> = { visgraat: 'parket', planken: 'planken', tegels: 'tegels', mozaiek: 'steentjes', blauw: 'blauw', roze: 'roze', lila: 'lila', geel: 'geel', stipjes: 'stippen', baksteen: 'baksteen', staal: 'metaal', klinkers: 'klinkers', gras: 'gras', aarde: 'aarde', tent: 'tentdoek', water: 'water', sneeuw: 'sneeuw' };

function Staal({ vloer }: { vloer: VloerId }) {
  const v = vloerVan(vloer);
  return <svg className="staal" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill={v.kleur} />{v.patroon}</svg>;
}
/** Alle muren rond een vakje. */
const randen = (r: number, k: number): Omit<Gat, 'soort'>[] => [{ as: 'h', r, k }, { as: 'v', r, k: k + 1 }, { as: 'h', r: r + 1, k }, { as: 'v', r, k }];

export function Huis({ huis: l, zet, bewaard, terug }: { huis: EigenLocatie; zet: (l: EigenLocatie) => void; bewaard: boolean; terug: () => void }) {
  const { n } = l;
  const [stand, setStand] = useState<Stand>('kamers');
  const [kamer, setKamer] = useState(l.kamers[0]!.id);
  const [soort, setSoort] = useState('tafel');
  const [vorige, setVorige] = useState<EigenLocatie[]>([]);
  const [paneel, setPaneel] = useState<null | 'nieuw' | 'kamer'>(null);
  const [zeg, setZeg] = useState('');
  const [gedaan, setGedaan] = useState<number | null>(null);
  const [uitslag, setUitslag] = useState<Keuring | null>(null);
  const [focus, setFocus] = useState(0);
  const vlak = useRef<HTMLDivElement>(null);
  const werkblad = useRef<HTMLDivElement>(null);
  // Bij ander gereedschap wordt de lijst eronder korter. Zorg dat het bord dan helemaal in beeld blijft.
  useLayoutEffect(() => { if (werkblad.current!.getBoundingClientRect().top < 0) werkblad.current!.scrollIntoView(); }, [stand]);
  const nu = useRef(l);
  nu.current = l;
  const verfde = useRef<number | null>(null);
  /** Een vinger op het bord bij Spullen: loslaten zet neer, vasthouden haalt weg. */
  const druk = useRef<{ cel: number; x: number; y: number; klok?: ReturnType<typeof setTimeout> } | null>(null);
  const werker = useRef<Worker | null>(null);
  useEffect(() => () => { werker.current?.terminate(); clearTimeout(druk.current?.klok); }, []);

  const kaart = useMemo(() => naarKaart(l), [l]);
  const fouten = useMemo(() => foutenIn(l), [l]);
  const gekozen = l.kamers.find((x) => x.id === kamer) ?? l.kamers[0]!;

  /** `stap` is false als dit bij dezelfde veeg hoort: dan is het samen één keer ongedaan maken. */
  const wijzig = (naar: EigenLocatie, stap = true) => {
    if (naar === nu.current) return;
    werker.current?.terminate();
    setGedaan(null);
    setUitslag(null);
    if (stap) { const oud = nu.current; setVorige((v) => [...v.slice(-49), oud]); }
    nu.current = naar;
    zet(naar);
  };
  const pasKamer = (d: Partial<EigenKamer>) => wijzig(zetKamers(l, l.kamers.map((x) => (x.id === gekozen.id ? { ...x, ...d } : x))));
  const nieuweKamer = (x: Omit<EigenKamer, 'id'>) => {
    const id = nieuwKamerId(l);
    wijzig(zetKamers(l, [...l.kamers, { ...x, id }]));
    setKamer(id);
    setStand('kamers');
    setPaneel(x.naam ? null : 'kamer');
  };

  const plek = (e: PointerEvent) => {
    const v = vlak.current!.getBoundingClientRect();
    const maat = n * 100 + 2 * RAND;
    const as = (p: number, begin: number, breed: number) => Math.min(n - 0.001, Math.max(0, (((p - begin) / breed) * maat - RAND) / 100));
    return { x: as(e.clientX, v.left, v.width), y: as(e.clientY, v.top, v.height) };
  };
  const gat = (o: Omit<Gat, 'soort'> | undefined, s: Gat['soort']) => {
    const naar = o && zetGat(nu.current, { ...o, soort: s });
    if (naar) wijzig(naar);
    else setZeg(s === 'deur' ? 'Een deur past alleen in een muur. Tik dicht bij een muur.' : 'Een raam past alleen in de muur van een kamer binnen. Tik dicht bij zo’n muur.');
  };
  const doe = (cel: number, stap = true) => {
    setZeg('');
    const h = nu.current;
    if (stand === 'kamers') return wijzig(verf(h, cel, gekozen.id), stap);
    if (stand === 'gum') return wijzig(gum(h, cel), stap);
    const naar = zetDing(h, cel, soort);
    if (naar) wijzig(naar);
    else setZeg(`${hoofdletter(voorwerpSoort(soort).naam)} past hier niet. Er zijn twee vrije vakjes naast elkaar nodig, in dezelfde kamer.`);
  };
  const stopDruk = () => { clearTimeout(druk.current?.klok); druk.current = null; };
  const omlaag = (e: PointerEvent) => {
    if (e.button || !e.isPrimary) return;
    const { x, y } = plek(e);
    const [r, k] = [Math.floor(y), Math.floor(x)];
    if (stand === 'deur' || stand === 'raam') {
      setZeg('');
      const ver = ({ as, r: a, k: b }: Omit<Gat, 'soort'>) => (as === 'h' ? Math.abs(y - a) : Math.abs(x - b));
      const past = (o: Omit<Gat, 'soort'>) => pastGat(nu.current, { ...o, soort: stand });
      return gat(randen(r, k).filter((o) => past(o) && ver(o) < 0.5).sort((a, b) => ver(a) - ver(b))[0], stand);
    }
    const cel = r * n + k;
    vlak.current!.setPointerCapture(e.pointerId);
    if (stand === 'spullen') {
      stopDruk();
      druk.current = { cel, x: e.clientX, y: e.clientY };
      if (dingOp(nu.current, cel))
        druk.current.klok = setTimeout(() => {
          druk.current = null;
          setZeg('');
          navigator.vibrate?.(12);
          wijzig(gum(nu.current, cel));
        }, 420);
      return;
    }
    verfde.current = cel;
    // Eén veeg is één stap terug, ook als het eerste vakje al goed was.
    const oud = nu.current;
    setVorige((v) => [...v.slice(-49), oud]);
    doe(cel, false);
  };
  const schuif = (e: PointerEvent) => {
    const d = druk.current;
    if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) stopDruk();
    if (verfde.current === null) return;
    const { x, y } = plek(e);
    const [r1, k1] = [Math.floor(y), Math.floor(x)];
    const [r0, k0] = [Math.floor(verfde.current / n), verfde.current % n];
    // Bij een snelle veeg slaat de telefoon vakjes over: vul de lijn ertussen.
    const stappen = Math.max(Math.abs(r1 - r0), Math.abs(k1 - k0));
    for (let i = 1; i <= stappen; i++) doe(Math.round(r0 + ((r1 - r0) * i) / stappen) * n + Math.round(k0 + ((k1 - k0) * i) / stappen), false);
    verfde.current = r1 * n + k1;
  };
  const omhoog = () => {
    const d = druk.current;
    stopDruk();
    if (d) doe(d.cel);
    los();
  };
  const los = () => {
    stopDruk();
    if (verfde.current === null) return;
    verfde.current = null;
    setVorige((v) => (v.at(-1) === nu.current ? v.slice(0, -1) : v));
  };
  const viaToets = (c: number) => {
    if (stand !== 'deur' && stand !== 'raam') return doe(c);
    // Zonder vinger: telkens de volgende muur van dit vakje.
    const muren = randen(Math.floor(c / n), c % n).filter((o) => pastGat(l, { ...o, soort: stand }));
    gat(muren.find((o) => !l.openingen.some((x) => x.as === o.as && x.r === o.r && x.k === o.k && x.soort === stand)) ?? muren[0], stand);
  };
  const toets = (e: KeyboardEvent) => {
    const stap = { ArrowUp: -n, ArrowDown: n, ArrowLeft: focus % n ? -1 : 0, ArrowRight: focus % n < n - 1 ? 1 : 0 }[e.key];
    if (stap === undefined) return;
    e.preventDefault();
    const naar = focus + stap;
    if (naar < 0 || naar >= n * n) return;
    setFocus(naar);
    vlak.current!.querySelectorAll('button')[naar]!.focus();
  };

  const controleer = () => {
    const w = new Worker(new URL('../worker/keurder.ts', import.meta.url), { type: 'module' });
    werker.current?.terminate();
    werker.current = w;
    setGedaan(0);
    setUitslag(null);
    w.onmessage = (e: MessageEvent<{ gedaan?: number; klaar?: Keuring }>) => {
      if (e.data.gedaan !== undefined) setGedaan(e.data.gedaan);
      if (!e.data.klaar) return;
      w.terminate();
      setGedaan(null);
      setUitslag(e.data.klaar);
      if (isGoed(e.data.klaar)) zet({ ...nu.current, gekeurd: true });
    };
    w.onerror = () => { w.terminate(); setGedaan(null); setZeg('De controle is niet gelukt. Probeer het nog een keer.'); };
    w.postMessage(kaart);
  };

  const groep = (titel: string, op: boolean) => (
    <>
      <h3>{titel}</h3>
      <div className="vormen tekeningen">
        {DINGEN.filter((d) => !!d.op === op).map((d) => <button key={d.soort} data-ding={d.soort} aria-pressed={d.soort === soort} onClick={() => setSoort(d.soort)}><Tekening soort={d.soort} /><span>{d.naam}</span></button>)}
      </div>
    </>
  );
  return (
    <main className="thuis familie huis">
      <header>
        <button className="terugknop" onClick={terug} aria-label="Terug naar de huizen">{ICOON.terug}</button>
        <h1>{l.naam.trim() || 'Eigen huis'}</h1>
        <button className="terugknop" disabled={!vorige.length} aria-label="Ongedaan maken" onClick={() => { const v = vorige.at(-1)!; setVorige(vorige.slice(0, -1)); setZeg(''); werker.current?.terminate(); setGedaan(null); setUitslag(null); nu.current = v; zet(v); }}>{ICOON.ongedaan}</button>
      </header>
      {!bewaard && <p role="alert" className="waarschuwing">Bewaren lukt niet op dit toestel. Maak onderaan een bestand voordat je de app sluit.</p>}
      {/* Het bord blijft in beeld zolang je iets uitkiest, en schuift daarna mee weg. */}
      <div ref={werkblad}>
      <div className="tekenplek">
        <div className="bordvak">
          <svg viewBox={`-${RAND} -${RAND} ${n * 100 + 2 * RAND} ${n * 100 + 2 * RAND}`} aria-hidden="true"><Plattegrond kaart={kaart} /></svg>
          <div ref={vlak} className="vlak richten" role="grid" aria-label={`Tekening, ${n} bij ${n} vakjes`} style={{ gridTemplateColumns: `repeat(${n}, 1fr)`, padding: `${(RAND / (n * 100 + 18)) * 100}%` }}
            onPointerDown={omlaag} onPointerMove={schuif} onPointerUp={omhoog} onPointerCancel={los} onContextMenu={(e) => e.preventDefault()} onKeyDown={toets}>
            {l.kamerVan.map((id, c) => (
              <button key={c} type="button" role="gridcell" data-cel={c} tabIndex={c === focus ? 0 : -1} onFocus={() => setFocus(c)} onClick={(e) => e.detail === 0 && viaToets(c)}
                aria-label={[`rij ${Math.floor(c / n) + 1}, kolom ${(c % n) + 1}`, l.kamers.find((x) => x.id === id)!.naam, dingOp(l, c) && voorwerpSoort(dingOp(l, c)!.soort).naam].filter(Boolean).join(', ')} />
            ))}
          </div>
        </div>
        <div className="gereedschap" role="group" aria-label="Wat wil je tekenen">
          {STANDEN.map(([s, t]) => <button key={s} aria-pressed={s === stand} onClick={() => { setStand(s); setZeg(''); }}>{t}</button>)}
        </div>
        {zeg && <p role="status" className="zeg">{zeg}</p>}
      </div>

      <section className="palet">
        {stand === 'kamers' && (
          <>
            <p>Kies een kamer en veeg over de vakjes.</p>
            <div className="kamers" role="group" aria-label="Kamers">
              {l.kamers.map((x) => <button key={x.id} data-kamer={x.id} aria-pressed={x.id === gekozen.id} onClick={() => setKamer(x.id)}><Staal vloer={x.vloer} />{x.naam.trim() || 'zonder naam'}</button>)}
              {l.kamers.length < GRENS.kamers && <button className="erbij" onClick={() => setPaneel('nieuw')}>Kamer toevoegen</button>}
            </div>
            <button className="link" onClick={() => setPaneel('kamer')}>Pas {gekozen.naam.trim() ? `“${gekozen.naam.trim()}”` : 'deze kamer'} aan</button>
          </>
        )}
        {stand === 'spullen' && (
          <>
            <p>Kies een voorwerp en tik op een vakje. Tik nog een keer om een groot voorwerp te draaien. Houd het vast om het weg te halen.</p>
            {groep('Hier kan iemand op of in', true)}
            {groep('Hier kan niemand staan', false)}
          </>
        )}
        {(stand === 'deur' || stand === 'raam') && (
          <>
            <p>{stand === 'deur' ? 'Tik op een muur tussen twee kamers. Buiten wordt het vanzelf een hekje.' : 'Tik op de muur van een kamer binnen.'} Nog een keer tikken haalt het weer weg.</p>
            <button className="knop rustig" disabled={kaart.kamers.length < 2} onClick={() => wijzig(vanzelfOpen(l))}>{l.openingen.length ? 'Zet alle deuren en ramen opnieuw' : 'Zet deuren en ramen vanzelf'}</button>
          </>
        )}
        {stand === 'gum' && <p>Tik op een voorwerp om het weg te halen.</p>}
      </section>
      </div>

      <section>
        <h2>Spelen in dit huis</h2>
        {fouten.length > 0 ? (
          <ul className="punten">
            {fouten.map((x) => <li key={x.tekst}>{x.tekst}{x.splits && l.kamers.length < GRENS.kamers && <button className="link" onClick={() => wijzig(splits(l, x.splits!))}>Maak er aparte kamers van</button>}</li>)}
          </ul>
        ) : l.gekeurd ? (
          <div className="goed" role="status">
            <p><b>Dit huis is klaar.</b> Je vindt het in het album bij Nieuwe zaak.</p>
            {tips(kaart).map((t) => <p key={t}>Tip: {t}</p>)}
          </div>
        ) : uitslag ? (
          <div role="alert" className="waarschuwing">
            <p><b>Hier zijn nog niet genoeg zaken mee te maken.</b> {uitslag.gelukt === 0 ? 'Geen enkele proefzaak lukte.' : `Van de ${uitslag.totaal} proefzaken lukten er ${uitslag.gelukt}.`}</p>
            <ul className="punten">{advies(kaart, uitslag).map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        ) : <p>De app maakt {PROEVEN} proefzaken om te kijken of dit huis geschikt is.</p>}
        {!l.gekeurd && <button className="knop groot" disabled={fouten.length > 0 || gedaan !== null} onClick={controleer}>{gedaan === null ? 'Controleer dit huis' : `Proefzaak ${Math.min(PROEVEN, gedaan + 1)} van ${PROEVEN}`}</button>}
        {l.gekeurd && <button className="knop groot" onClick={() => { location.hash = '/'; }}>Naar het album</button>}
      </section>
      <section>
        <h2>Naam en bestand</h2>
        <label className="veld"><span>Naam van het huis</span><input value={l.naam} maxLength={GRENS.naam} onChange={(e) => zet({ ...l, naam: schoon(e.target.value) })} /></label>
        <p className="klein">Met een bestand speel je op een ander toestel in hetzelfde huis. Daarin staan de naam van het huis, de plattegrond en de namen van de kamers.</p>
        <button className="knop rustig" onClick={() => bewaarBestand(`huis-${l.naam.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'eigen'}.json`, schrijfLocatie(l))}>Bewaar dit huis als bestand</button>
      </section>

      {paneel === 'nieuw' && (
        <Paneel titel="Welke kamer?" sluit={() => setPaneel(null)}>
          <div className="kamers licht">
            {KAMERS.filter((x) => !l.kamers.some((y) => y.naam === x.naam)).map((x) => <button key={x.naam} onClick={() => nieuweKamer(x)}><Staal vloer={x.vloer} />{x.naam}</button>)}
            <button onClick={() => nieuweKamer({ naam: '', lidwoord: 'de', voorzetsel: 'in', buiten: false, vloer: VLOEREN.find((v) => !l.kamers.some((y) => y.vloer === v)) ?? 'planken' })}>Iets anders</button>
          </div>
        </Paneel>
      )}
      {paneel === 'kamer' && (
        <Paneel titel="Kamer aanpassen" sluit={() => setPaneel(null)}>
          <div className="formulier">
            <label className="veld"><span>Naam van de kamer</span><input value={gekozen.naam} maxLength={GRENS.kamernaam} onChange={(e) => pasKamer({ naam: schoon(e.target.value) })} /></label>
            <div className="tweeling">
              <div className="keuzes" role="group" aria-label="In of op">{(['in', 'op'] as const).map((v) => <button key={v} aria-pressed={v === gekozen.voorzetsel} onClick={() => pasKamer({ voorzetsel: v })}>{v}</button>)}</div>
              <div className="keuzes" role="group" aria-label="Lidwoord">{([['de', 'de'], ['het', 'het'], ['', 'geen']] as const).map(([v, t]) => <button key={t} aria-pressed={v === gekozen.lidwoord} onClick={() => pasKamer({ lidwoord: v })}>{t}</button>)}</div>
            </div>
            {gekozen.naam.trim() && <p>Zo staat het in een aanwijzing: “<Vet t={`Was ${inKamer({ ...gekozen, naam: gekozen.naam.trim() })}.`} />”</p>}
            <div className="instellingen"><label><span><b>Buiten</b><small>Bijvoorbeeld een tuin of balkon.</small></span><input type="checkbox" role="switch" checked={gekozen.buiten} onChange={(e) => pasKamer({ buiten: e.target.checked })} /></label></div>
            <div className="stalen" role="group" aria-label="Vloer">{VLOEREN.map((v) => <button key={v} aria-label={VLOERNAAM[v]} aria-pressed={v === gekozen.vloer} onClick={() => pasKamer({ vloer: v })}><Staal vloer={v} /></button>)}</div>
            <button className="knop" onClick={() => setPaneel(null)}>Klaar</button>
            {l.kamers.length > 1 && <button className="knop rustig" onClick={() => { const naar = verwijderKamer(l, gekozen.id); wijzig(naar); setKamer(naar.kamers[0]!.id); setPaneel(null); }}>Verwijder deze kamer</button>}
          </div>
        </Paneel>
      )}
    </main>
  );
}
