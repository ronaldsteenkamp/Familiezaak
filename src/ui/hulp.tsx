import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { actueel, type Bezetting } from '../family/bezetting.ts';
import { DEMOFAMILIE } from '../family/demo.ts';
import type { Kant } from '../engine/model.ts';
import { korteKant, type Familielid } from '../family/model.ts';
import { datumVan } from '../spel/dag.ts';
import type { Spel } from '../spel/spel.ts';
import { uitslagTekst } from '../text/uitslag.ts';
import { verhaal, type Profielen, type Verhaal } from '../text/verhaal.ts';
import type { Namen } from '../text/aanwijzingen.ts';

/** De mensen in een zaak: gezichten, namen en familiekanten. */
export type Cast = { lid: (id: string) => Familielid; namen: Namen; kort: (k: Kant) => string };
export function maakCast({ kanten, personen }: Bezetting): Cast {
  const per = new Map(personen.map((l) => [l.id, l]));
  const lid = (id: string) => per.get(id)!;
  return { lid, namen: { persoon: (id) => lid(id).naam.trim() || 'Naamloos', kant: (k) => kanten[k] }, kort: (k) => korteKant(kanten[k]) };
}
/** De teksten bij een zaak. Wat iemand zelf bij een eigen zaak invulde, gaat voor. */
export function spelVerhaal(s: Spel, namen: Namen, profiel?: Profielen): Verhaal {
  const v = verhaal(s.zaak, s.toon, namen, profiel, s.dag?.soort === 'feest');
  const eigen = s.eigen?.inleiding;
  return { ...v, alineas: eigen ? [eigen, v.alineas.at(-1)!] : v.alineas, titel: s.eigen?.titel || v.titel, inleiding: s.eigen?.inleiding || v.inleiding };
}
const CastContext = createContext<Cast>(maakCast(actueel(undefined, DEMOFAMILIE)));
export const CastGever = CastContext.Provider;
export const useCast = () => useContext(CastContext);

/** De dag in Nederland. Springt vanzelf om, ook als de app open bleef staan. */
export function useDatum() {
  const [datum, zet] = useState(() => datumVan(Date.now()));
  useEffect(() => {
    const kijk = () => zet(datumVan(Date.now()));
    const t = setInterval(kijk, 20_000);
    document.addEventListener('visibilitychange', kijk);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', kijk); };
  }, []);
  return datum;
}

async function kopieer(tekst: string): Promise<string> {
  try {
    await navigator.clipboard.writeText(tekst);
    return 'Gekopieerd.';
  } catch {
    return 'Kopiëren lukt niet op dit toestel.';
  }
}
/** Opent het deelmenu van de telefoon. Is dat er niet, dan komt de tekst op het klembord. */
export async function deel(tekst: string): Promise<string> {
  if (!navigator.share) return kopieer(tekst);
  try {
    await navigator.share({ text: tekst });
    return '';
  } catch (e) {
    return (e as Error).name === 'AbortError' ? '' : kopieer(tekst);
  }
}
export function Kopieer({ tekst, knop }: { tekst: string; knop: string }) {
  const [melding, zet] = useState('');
  return <><button type="button" className="knop rustig" onClick={() => void kopieer(tekst).then(zet)}>{knop}</button>{melding && <span role="status">{melding}</span>}</>;
}
export function DeelUitslag({ spel }: { spel: Spel }) {
  const [melding, zet] = useState('');
  return <><button className="knop rustig" onClick={() => void deel(uitslagTekst(spel, location.origin + location.pathname)).then(zet)}>Deel je resultaat</button>{melding && <span role="status">{melding}</span>}</>;
}

/** Tekst tussen sterretjes wordt vet. */
export const Vet = ({ t }: { t: string }) => <>{t.split('*').map((s, n) => (n % 2 ? <b key={n}>{s}</b> : s))}</>;

const icoon = (d: ReactNode) => <svg viewBox="0 0 24 24" className="icoon" aria-hidden="true">{d}</svg>;
export const ICOON = {
  terug: icoon(<path d="M15 4l-8 8 8 8" />),
  menu: icoon(<path d="M4 7h16M4 12h16M4 17h16" />),
  kruis: icoon(<path d="M5 5l14 14M19 5L5 19" />),
  gum: icoon(<><path d="M9 20L3.500 14.500 14 4l6.500 6.500L11 20Z" /><path d="M8.500 9.500l6.500 6.500M11 20h9" /></>),
  ongedaan: icoon(<path d="M9 4L4 9l5 5M4 9h10a5.500 5.500 0 010 11H8" />),
  hint: icoon(<><circle cx="10" cy="10" r="6.500" /><path d="M15 15l6 6" /></>),
  vink: icoon(<path d="M4 13l5 6L20 5" />),
  potlood: icoon(<><path d="M4 20l1.500-5L16 4.500l3.500 3.500L9 18.500Z" /><path d="M13.500 7l3.500 3.500" /></>),
  persoon: icoon(<><circle cx="12" cy="8" r="4.500" /><path d="M4 21c0-5 4-7 8-7s8 2 8 7" /></>),
};

/** Paneel dat over het scherm schuift; Escape en tikken ernaast sluiten het. */
export function Paneel({ titel, sluit, children, klasse = '' }: { titel: string; sluit: () => void; children: ReactNode; klasse?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog ref={ref} className={`paneel ${klasse}`} aria-label={titel} onCancel={(e) => { e.preventDefault(); sluit(); }} onClick={(e) => e.target === ref.current && sluit()}>
      <div className="paneel-in">
        <div className="paneel-kop"><h2>{titel}</h2><button onClick={sluit} aria-label="Sluiten">{ICOON.kruis}</button></div>
        {children}
      </div>
    </dialog>
  );
}
