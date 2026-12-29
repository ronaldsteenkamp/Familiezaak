import { useState } from 'react';
import { MAX, schoon } from '../family/bestand.ts';
import type { EigenVoorwerp, Familie, Huisdier } from '../family/model.ts';
import { KAARTEN } from '../scenes/kaarten.ts';
import { HUISDIEREN, VOORWERPEN, voorwerpSoort, WISSEL } from '../scenes/voorwerpen.ts';
import { hoofdletter } from '../text/aanwijzingen.ts';
import type { FamilieProps } from './Familie.tsx';
import { ICOON, Paneel } from './hulp.tsx';
import { locatienamen } from './KiesZaak.tsx';
import { nieuweSeed } from './maakSpel.ts';
import { VoorwerpTekening } from './tekening/Voorwerpen.tsx';

export const Tekening = ({ soort }: { soort: string }) => {
  const b = (voorwerpSoort(soort).maten as readonly number[]).includes(1) ? 1 : 2;
  const staand = ['bed', 'logeermatras', 'luchtbed', 'slaapzak'].includes(soort);
  const [w, h] = staand ? [1, b] : [b, 1];
  return <svg viewBox={`0 0 ${w * 100} ${h * 100}`} aria-hidden="true"><VoorwerpTekening soort={soort} breed={w} hoog={h} /></svg>;
};
const isDier = (s: string) => (HUISDIEREN as readonly string[]).includes(s);

export function Spullen({ familie: f, zetFamilie, terug }: FamilieProps & { terug: () => void }) {
  const [kiezen, setKiezen] = useState(false);
  const plekken = (soort: string) => [...new Set(KAARTEN.filter((k) => k.voorwerpen.some((v) => v.soort === soort || (WISSEL[v.soort as keyof typeof WISSEL] as readonly string[] | undefined)?.includes(soort))).map((k) => locatienamen(f)[k.locatie]))].join(', ');
  const dier = (id: string, d: Partial<Huisdier>) => zetFamilie({ ...f, huisdieren: f.huisdieren.map((x) => (x.id === id ? { ...x, ...d } : x)) });
  const ding = (soort: string, d: Partial<EigenVoorwerp>) => zetFamilie({ ...f, voorwerpen: f.voorwerpen.map((x) => (x.soort === soort ? { ...x, ...d } : x)) });
  const weg = (zet: Partial<Familie>, naam: string) => <button className="weg" aria-label={`Verwijder ${naam}`} onClick={() => zetFamilie({ ...f, ...zet })}>{ICOON.kruis}</button>;

  return (
    <main className="thuis familie">
      <header><button className="terugknop" onClick={terug} aria-label="Terug naar de familie">{ICOON.terug}</button><h1>Dieren en spullen</h1></header>
      <section>
        <h2>Huisdieren</h2>
        <p>Een huisdier staat als voorwerp op het bord, op een plek waar niemand kan staan. Op een klein bord past er één.</p>
        <ul className="spullen">
          {f.huisdieren.map((d) => (
            <li key={d.id} data-dier={d.soort}>
              <span className="tegel"><Tekening soort={d.soort} /></span>
              <div>
                <label className="veld"><span>Naam</span><input value={d.naam} maxLength={MAX.dier} onChange={(e) => dier(d.id, { naam: schoon(e.target.value) })} /></label>
                <label className="veld"><span>Soort</span><select value={d.soort} onChange={(e) => dier(d.id, { soort: e.target.value as Huisdier['soort'] })}>{HUISDIEREN.map((s) => <option key={s} value={s}>{hoofdletter(VOORWERPEN[s].naam)}</option>)}</select></label>
              </div>
              {weg({ huisdieren: f.huisdieren.filter((x) => x.id !== d.id) }, d.naam || 'dit huisdier')}
            </li>
          ))}
        </ul>
        {f.huisdieren.length < MAX.dieren && <button className="knop rustig" onClick={() => zetFamilie({ ...f, huisdieren: [...f.huisdieren, { id: `d-${nieuweSeed()}`, soort: 'hond', naam: '' }] })}>Voeg een huisdier toe</button>}
      </section>
      <section>
        <h2>Eigen voorwerpen</h2>
        <p>Kies een tekening en geef haar een eigen naam, bijvoorbeeld “lekke tuinstoel” of “oma’s stoel”.</p>
        <ul className="spullen">
          {f.voorwerpen.map((v) => (
            <li key={v.soort} data-ding={v.soort}>
              <span className="tegel"><Tekening soort={v.soort} /></span>
              <div>
                <label className="veld"><span>Naam in plaats van {voorwerpSoort(v.soort).naam}</span><input value={v.naam} maxLength={MAX.voorwerp} onChange={(e) => ding(v.soort, { naam: schoon(e.target.value) })} /></label>
                <div className="keuzes" role="group" aria-label="Lidwoord">{([['de', 'de'], ['het', 'het'], ['', 'geen']] as const).map(([k, t]) => <button key={t} aria-pressed={k === v.lidwoord} onClick={() => ding(v.soort, { lidwoord: k })}>{t}</button>)}</div>
                <small>{v.naam.trim() ? `“Was direct naast ${v.lidwoord ? `${v.lidwoord} ` : ''}${v.naam.trim()}.”` : 'Nog geen naam.'} Te zien op: {plekken(v.soort)}.{!v.lidwoord && ' Alleen als er één van op de kaart staat.'}</small>
              </div>
              {weg({ voorwerpen: f.voorwerpen.filter((x) => x.soort !== v.soort) }, v.naam || 'dit voorwerp')}
            </li>
          ))}
        </ul>
        {f.voorwerpen.length < MAX.voorwerpen && <button className="knop rustig" onClick={() => setKiezen(true)}>Voeg een voorwerp toe</button>}
      </section>
      {kiezen && (
        <Paneel titel="Kies een tekening" sluit={() => setKiezen(false)}>
          <div className="vormen tekeningen">
            {Object.entries(VOORWERPEN).filter(([s]) => !isDier(s) && !f.voorwerpen.some((v) => v.soort === s)).map(([s, v]) => (
              <button key={s} onClick={() => { zetFamilie({ ...f, voorwerpen: [...f.voorwerpen, { soort: s, naam: '', lidwoord: v.lidwoord }] }); setKiezen(false); }}><Tekening soort={s} /><span>{v.naam}</span></button>
            ))}
          </div>
        </Paneel>
      )}
    </main>
  );
}
