import { DEMOFAMILIE } from '../family/demo.ts';
import type { Familielid } from '../family/model.ts';
import { hoofdletter } from '../text/aanwijzingen.ts';
import { personageVan } from '../text/personages.ts';
import { useState } from 'react';
import { Paneel } from './hulp.tsx';
import { Avatar } from './tekening/Avatar.tsx';

/** Het verhaal van een verzonnen personage. */
export function PersonagePaneel({ l, sluit }: { l: Familielid; sluit: () => void }) {
  const p = personageVan(l);
  if (!p) return null;
  return (
    <Paneel titel={hoofdletter(l.naam)} sluit={sluit} klasse="personage">
      <div className="personagekop"><span className="plaat"><Avatar u={l.uiterlijk} /></span><p><b>{p.rol}</b></p></div>
      {p.verhaal.map((a) => <p key={a}>{a}</p>)}
    </Paneel>
  );
}

/** Alle verzonnen personages bij elkaar, onderaan het familiescherm. */
export function VasteGezichten() {
  const [wie, setWie] = useState<Familielid | null>(null);
  return (
    <section data-vast>
      <h2>De verzonnen familie</h2>
      <p>Zij spelen mee zolang er geen eigen familie is. Tik op een foto voor hun verhaal.</p>
      <div className="muur vier">
        {[...DEMOFAMILIE.leden, ...DEMOFAMILIE.gasten].map((l) => (
          <button key={l.id} className="foto" data-personage={l.id} onClick={() => setWie(l)}><span className="plaat"><Avatar u={l.uiterlijk} dichtbij /></span><span className="naam">{l.naam.replace(/^de /, '')}</span></button>
        ))}
      </div>
      {wie && <PersonagePaneel l={wie} sluit={() => setWie(null)} />}
    </section>
  );
}
