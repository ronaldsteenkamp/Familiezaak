import { useState, useSyncExternalStore } from 'react';

type Vraag = Event & { prompt: () => Promise<unknown> };
let vraag: Vraag | null = null;
const luisteraars = new Set<() => void>();
const zetVraag = (v: Vraag | null) => { vraag = v; luisteraars.forEach((f) => f()); };
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); zetVraag(e as Vraag); });
addEventListener('appinstalled', () => zetVraag(null));
/** De browser meldt soms pas na een paar tellen dat de app te installeren is. */
const useVraag = () => useSyncExternalStore((f) => { luisteraars.add(f); return () => luisteraars.delete(f); }, () => vraag);

export const staatOpBeginscherm = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
export const isIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

const Knop = ({ v }: { v: Vraag }) => <button className="knop" onClick={() => { void v.prompt(); zetVraag(null); }}>Installeer de app</button>;
const ANDROID = 'Tik rechtsboven op het menu met de drie puntjes en kies “App installeren” of “Toevoegen aan startscherm”. Staat dat er niet bij, kies dan eerst “Openen in Chrome”.';
const IPHONE = 'Open deze pagina in Safari, tik op Deel en kies “Zet op beginscherm”.';

export function Installeer() {
  const v = useVraag();
  if (staatOpBeginscherm()) return null;
  return (
    <div className="installeer">
      <h2>Op je beginscherm</h2>
      {isIphone() ? <p>{IPHONE}</p> : v ? <Knop v={v} /> : <p>Kies in het menu van je browser “App installeren” of “Toevoegen aan startscherm”.</p>}
      <p className="klein">Daarna speel je ook zonder internet.</p>
    </div>
  );
}

/** Bij de instellingen staat altijd een knop. Kan de browser het niet zelf, dan legt de knop uit hoe het wel moet. */
export function InstalleerKnop() {
  const v = useVraag();
  const [toon, setToon] = useState(false);
  if (staatOpBeginscherm()) return <p className="klein">De app is geïnstalleerd.</p>;
  return (
    <div className="installeer">
      {v ? <Knop v={v} /> : <button className="knop" aria-expanded={toon} onClick={() => setToon(true)}>Installeer de app</button>}
      {toon && !v && <p role="status">{isIphone() ? IPHONE : matchMedia('(pointer: coarse)').matches ? ANDROID : 'Kies in het menu van je browser “App installeren”. In Firefox kan dat niet, gebruik dan Chrome of Edge.'}</p>}
      <p className="klein">Dan opent hij als een gewone app en speel je ook zonder internet.</p>
    </div>
  );
}

const WEG = 'familiezaak.installeer';
/** Bovenaan het album, met een knop als de browser dat toestaat en anders met uitleg, tot de app geïnstalleerd is of je hem wegtikt. */
export function InstalleerStrook() {
  const v = useVraag();
  const [weg, setWeg] = useState(() => { try { return localStorage.getItem(WEG) === 'nee'; } catch { return false; } });
  if (weg || staatOpBeginscherm() || (!v && !isIphone() && !matchMedia('(pointer: coarse)').matches)) return null;
  return (
    <section className="welkom installeerstrook">
      <p><b>Zet De Familiezaak op je telefoon.</b> {isIphone() ? IPHONE : v ? 'Dan opent hij als een gewone app.' : ANDROID}</p>
      <div className="knoppen">
        {!isIphone() && v && <Knop v={v} />}
        <button className="link" onClick={() => { try { localStorage.setItem(WEG, 'nee'); } catch { /* dan komt hij terug */ } setWeg(true); }}>Niet nu</button>
      </div>
    </section>
  );
}
