import type { Instellingen } from '../opslag/opslag.ts';

const RIJEN: [keyof Instellingen, string, string][] = [
  ['tikPlaatst', 'Tikken plaatst een persoon', 'Lang drukken maakt dan een notitie.'],
  ['autoKruis', 'Rij en kolom wegstrepen', 'Kruisjes verschijnen vanzelf als je iemand plaatst.'],
  ['groteTekst', 'Grote tekst', 'Het scherm wordt langer en je kunt scrollen.'],
];
export const InstellingenLijst = ({ i, zet }: { i: Instellingen; zet: (i: Instellingen) => void }) => (
  <div className="instellingen">
    {RIJEN.map(([k, naam, uitleg]) => (
      <label key={k}>
        <span><b>{naam}</b><small>{uitleg}</small></span>
        <input type="checkbox" role="switch" checked={i[k]} onChange={(e) => zet({ ...i, [k]: e.target.checked })} />
      </label>
    ))}
  </div>
);
