import { korteKant, type Familie } from '../family/model.ts';
import { kaartVoor, kanOp, naarKaart, speelbaar } from '../scenes/eigen.ts';
import { LOCATIES } from '../scenes/kaarten.ts';
import { MATEN } from '../scenes/niveaus.ts';
import type { Toon } from '../spel/spel.ts';
import { NIVEAUNAAM } from '../text/uitslag.ts';
import { Kaartje } from './Bord.tsx';

export const locatienamen = (f: Familie): Record<string, string> => ({
  ...Object.fromEntries(Object.entries(LOCATIES).map(([id, l]) => [id, l.naam])), huisA: `Huis ${korteKant(f.kanten.A)}`, huisB: `Huis ${korteKant(f.kanten.B)}`, tuin: 'Tuinfeest',
  ...Object.fromEntries(f.locaties.map((l) => [l.id, l.naam.trim() || 'Eigen huis'])),
});
export type Plek = { locatie: string; n: number; toon: Toon };

/** Een willekeurige plaats en soort zaak. Liever niet twee keer achter elkaar dezelfde plaats. */
export function loot(f: Familie, n: number, vorige?: string): Plek {
  const alle = [...Object.keys(LOCATIES).filter((l) => kanOp(f, l, n)), ...speelbaar(f).filter((l) => l.n === n).map((l) => l.id)];
  const anders = alle.filter((l) => l !== vorige);
  const uit = anders.length ? anders : alle;
  return { n, locatie: uit[Math.floor(Math.random() * uit.length)]!, toon: Math.random() < 0.5 ? 'moord' : 'mild' };
}

/** Niveau, locatie en soort zaak: alleen bij een eigen zaak. Op het startscherm loot de app. */
export function KiesZaak({ familie, plek, zet, naarHuizen }: { familie: Familie; plek: Plek; zet: (p: Plek) => void; naarHuizen: () => void }) {
  const { locatie, n, toon } = plek;
  const kan = (l: string, m = n) => kanOp(familie, l, m);
  const naam = locatienamen(familie);
  return (
    <>
      <div className="maten" role="group" aria-label="Niveau">
        {MATEN.map((m) => <button key={m} aria-pressed={m === n} onClick={() => zet({ ...plek, n: m, locatie: kan(locatie, m) ? locatie : 'woonboot' })}><b>{NIVEAUNAAM[m]}</b><small>{m}×{m}</small></button>)}
      </div>
      <div className="locaties" role="group" aria-label="Locatie">
        {Object.keys(LOCATIES).map((l) => (
          <button key={l} className="foto" aria-pressed={l === locatie} disabled={!kan(l)} onClick={() => zet({ ...plek, locatie: l })}>
            <span className="plaat"><Kaartje kaart={kaartVoor(familie, l, kan(l) ? n : 8)} /><i /><i /><i /><i /></span><span className="naam">{naam[l]}</span>
          </button>
        ))}
        {speelbaar(familie).map((l) => (
          <button key={l.id} className="foto" data-huis={l.id} aria-pressed={l.id === locatie} onClick={() => zet({ ...plek, locatie: l.id, n: l.n })}>
            <span className="plaat"><Kaartje kaart={naarKaart(l)} /><i /><i /><i /><i /></span><span className="naam">{naam[l.id]}<small>{l.n}×{l.n}</small></span>
          </button>
        ))}
      </div>
      <button className="link" onClick={naarHuizen}>{familie.locaties.length ? 'Eigen huizen tekenen en aanpassen' : 'Teken je eigen huis'}</button>
      {n === 10 && <p className="klein">Een bord van 10×10 kan overal, behalve in de twee huizen. Een eigen huis moet daarvoor zelf 10×10 zijn.</p>}
      <div className="toon" role="group" aria-label="Soort zaak">
        <button aria-pressed={toon === 'moord'} onClick={() => zet({ ...plek, toon: 'moord' })}>Moordzaak</button>
        <button aria-pressed={toon === 'mild'} onClick={() => zet({ ...plek, toon: 'mild' })}>Milde zaak</button>
      </div>
    </>
  );
}
