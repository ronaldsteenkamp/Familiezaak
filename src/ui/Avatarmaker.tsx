import { useState, type ReactNode } from 'react';
import { GROND, HAAR, HUID, OOG, SIERAAD, STOF, willekeurigUiterlijk } from '../family/keuzes.ts';
import type { Familie } from '../family/model.ts';
import { ONDERDELEN, type Uiterlijk } from '../family/uiterlijk.ts';
import { Avatar } from './tekening/Avatar.tsx';

const NAAM: Record<string, Record<string, string>> = {
  hoofd: { rond: 'Rond', ovaal: 'Ovaal', lang: 'Lang', breed: 'Breed', hart: 'Hartvormig', hoekig: 'Hoekig' },
  kapsel: { kaal: 'Kaal', dun: 'Dun, opzij', kort: 'Kort', scheiding: 'Scheiding', achterover: 'Achterover', knotje: 'Klein knotje', kuif: 'Kuif', slordig: 'Slordig', stekels: 'Stekels', golven: 'Golvend', krullen: 'Krullen', warrig: 'Warrig halflang', bob: 'Halflang', schouder: 'Schuine pony', lang: 'Lang', steil: 'Lang en steil', staart: 'Staart', vlecht: 'Vlecht', knot: 'Knot' },
  kettingvorm: { hanger: 'Hanger', fijn: 'Fijn', parels: 'Parels' },
  wenkbrauwen: { dun: 'Dun', dik: 'Dik', recht: 'Recht', boog: 'Gebogen' },
  ogen: { punt: 'Klein', open: 'Open', amandel: 'Met oogkleur', zwaar: 'Met wimpers', smal: 'Lachend' },
  neus: { klein: 'Klein', dop: 'Rond', recht: 'Recht', rechtrond: 'Recht en rond', breed: 'Breed', spits: 'Spits' },
  mond: { lach: 'Glimlach', tanden: 'Brede lach', grijns: 'Grijns', lippen: 'Volle lippen', klein: 'Klein', recht: 'Neutraal', duckface: 'Duckface' },
  bril: { rond: 'Rond', kat: 'Vlinder', recht: 'Recht', zacht: 'Zachte hoeken', metaal: 'Dun metaal' },
  baard: { snorretje: 'Snorretje', snor: 'Snor', stoppels: 'Stoppels', baard: 'Kort', vol: 'Vol' },
  kleding: { trui: 'Trui', noors: 'Wintertrui', rits: 'Trui met rits', sport: 'Sportshirt', overhemd: 'Overhemd', streep: 'Streepshirt', vest: 'Vest', jasje: 'Jasje', jas: 'Witte jas', boswachter: 'Boswachter', brandweer: 'Brandweer', verpleging: 'Verpleging', hoodie: 'Hoodie', training: 'Trainingsjack', spencer: 'Spencer', jurk: 'Ronde hals' },
  hoed: { kapitein: 'Kapitein', strohoed: 'Strohoed', vilthoed: 'Vilthoed', pet: 'Pet', helm: 'Brandweerhelm' },
};
const GROEPEN = ['Hoofd', 'Haar', 'Ogen', 'Neus en mond', 'Bril en baard', 'Kleding', 'Hoed', 'Achtergrond'] as const;

export function Avatarmaker({ u, zet, familie, id }: { u: Uiterlijk; zet: (u: Uiterlijk) => void; familie: Familie; id: string }) {
  const [groep, setGroep] = useState<(typeof GROEPEN)[number]>('Hoofd');
  const [vorige, setVorige] = useState<Uiterlijk | null>(null);
  const pas = (d: Partial<Uiterlijk>) => { setVorige(null); zet({ ...u, ...d }); };

  /** Elke keuze laat het eigen gezicht zien met alleen dat onderdeel veranderd. */
  const vorm = (titel: string, k: keyof typeof ONDERDELEN, geen?: string) => {
    const opties: (string | undefined)[] = [...(geen ? [undefined] : []), ...ONDERDELEN[k]];
    return (
      <Blok titel={titel}>
        <div className="vormen">
          {opties.map((o) => (
            <button key={o ?? 'geen'} aria-pressed={(u[k] ?? (k === 'kettingvorm' ? 'hanger' : undefined)) === o} onClick={() => pas({ [k]: o, ...(o === 'amandel' && !u.oogkleur && { oogkleur: OOG[0]![0] }) })}>
              <Avatar u={{ ...u, [k]: o }} dichtbij={k !== 'kleding' && k !== 'kettingvorm'} /><span>{o ? NAAM[k]![o] : geen}</span>
            </button>
          ))}
        </div>
      </Blok>
    );
  };
  const kleur = (titel: string, k: 'huid' | 'haar' | 'kleur' | 'hoedkleur' | 'oogkleur' | 'oorbel' | 'ketting' | 'achtergrond', lijst: readonly (readonly [string, string])[], geen?: string) => {
    const nu = u[k];
    // Een kleur uit een ingelezen bestand hoeft niet in de lijst te staan.
    const alle = nu && !lijst.some(([h]) => h === nu) ? [...lijst, [nu, 'eigen kleur'] as const] : lijst;
    const van = (h: string) => k === 'achtergrond' ? [...familie.leden, ...familie.gasten].find((l) => l.id !== id && l.uiterlijk.achtergrond === h) : undefined;
    return (
      <Blok titel={titel}>
        <div className="kleuren">
          {geen && <button className="geen" aria-pressed={!nu} onClick={() => pas({ [k]: undefined })}>{geen}</button>}
          {alle.map(([h, naam]) => {
            const ander = van(h);
            return <button key={h} style={{ background: h }} aria-pressed={h === nu} aria-label={ander ? `${naam}, al van ${ander.naam.trim() || 'iemand anders'}` : naam} title={naam} onClick={() => pas({ [k]: h })}>{ander && <Avatar u={ander.uiterlijk} klein />}</button>;
          })}
        </div>
      </Blok>
    );
  };
  const schakel = (k: 'blos' | 'sproeten' | 'headset' | 'rugzak', titel: string) => <label><span><b>{titel}</b></span><input type="checkbox" role="switch" checked={!!u[k]} onChange={(e) => pas({ [k]: e.target.checked })} /></label>;
  const scheef = Math.sign(u.scheef ?? 0);

  return (
    <div className="maker">
      <div className="groepen" role="group" aria-label="Onderdeel van het gezicht">
        {GROEPEN.map((g) => <button key={g} aria-pressed={g === groep} onClick={() => setGroep(g)}>{g}</button>)}
      </div>
      {groep === 'Hoofd' && <>{vorm('Vorm', 'hoofd')}{kleur('Huid', 'huid', HUID)}
        <Blok titel="Houding"><div className="keuzes">{[[-1, 'Naar links'], [0, 'Rechtop'], [1, 'Naar rechts']].map(([s, t]) => <button key={t} aria-pressed={s === scheef} onClick={() => pas({ scheef: (s as number) * 4 })}>{t}</button>)}</div></Blok>
        <div className="instellingen">{schakel('blos', 'Blosjes')}{schakel('sproeten', 'Sproeten')}</div></>}
      {groep === 'Haar' && <>{vorm('Kapsel', 'kapsel')}{kleur('Haarkleur, ook voor de baard', 'haar', HAAR)}</>}
      {groep === 'Ogen' && <>{vorm('Ogen', 'ogen')}{u.ogen === 'amandel' && kleur('Oogkleur', 'oogkleur', OOG)}{u.hoed ? <p className="klein">De wenkbrauwen zitten nu onder de hoed.</p> : vorm('Wenkbrauwen', 'wenkbrauwen')}</>}
      {groep === 'Neus en mond' && <>{vorm('Neus', 'neus')}{vorm('Mond', 'mond')}{u.baard === 'vol' && <p className="klein">Achter een volle baard zie je weinig van de mond.</p>}</>}
      {groep === 'Bril en baard' && <>{vorm('Bril', 'bril', 'Geen')}{vorm('Baard', 'baard', 'Geen')}</>}
      {groep === 'Kleding' && <>{vorm('Kleding', 'kleding')}{kleur('Kleur', 'kleur', STOF)}{kleur('Oorbellen', 'oorbel', STOF, 'Geen')}{kleur('Ketting', 'ketting', SIERAAD, 'Geen')}{u.ketting && vorm('Soort ketting', 'kettingvorm')}</>}
      {groep === 'Hoed' && <>{vorm('Hoed', 'hoed', 'Geen')}{u.hoed && kleur('Kleur', 'hoedkleur', STOF)}<div className="instellingen">{schakel('headset', 'Headset')}{schakel('rugzak', 'Rugzak')}</div></>}
      {groep === 'Achtergrond' && <>{kleur('Eigen kleur', 'achtergrond', GROND)}<p className="klein">Op het grote bord zijn notities stippen in deze kleur. Kies er een die nog niemand heeft.</p></>}
      <div className="knoppen onderaan">
        <button className="knop rustig" onClick={() => { setVorige(vorige ?? u); zet(willekeurigUiterlijk(`${Date.now()}`, u.achtergrond)); }}>Verras me</button>
        {vorige && <button className="knop rustig" onClick={() => { zet(vorige); setVorige(null); }}>Zet terug</button>}
      </div>
    </div>
  );
}
const Blok = ({ titel, children }: { titel: string; children: ReactNode }) => <section role="group" aria-label={titel}><h3>{titel}</h3>{children}</section>;
