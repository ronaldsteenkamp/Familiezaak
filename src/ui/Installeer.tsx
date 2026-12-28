import { useState } from 'react';

type Vraag = Event & { prompt: () => Promise<unknown> };
let vraag: Vraag | null = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); vraag = e as Vraag; });

export const staatOpBeginscherm = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
export const isIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

export function Installeer() {
  const [gevraagd, setGevraagd] = useState(false);
  if (staatOpBeginscherm()) return null;
  return (
    <div className="installeer">
      <h2>Op je beginscherm</h2>
      {isIphone() ? <p>Open deze pagina in Safari, tik op Deel en kies “Zet op beginscherm”.</p>
        : vraag && !gevraagd ? <button className="knop rustig" onClick={() => { void vraag!.prompt(); vraag = null; setGevraagd(true); }}>Zet op je beginscherm</button>
        : <p>Kies in het menu van je browser “App installeren” of “Toevoegen aan startscherm”.</p>}
      <p className="klein">Daarna speel je ook zonder internet.</p>
    </div>
  );
}
