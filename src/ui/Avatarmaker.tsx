import { useState, type ReactNode } from 'react';
import { GROND, HAAR, HUID, KOSTUUMS, OOG, SIERAAD, STOF, willekeurigUiterlijk } from '../family/keuzes.ts';
import type { Familie } from '../family/model.ts';
import { ONDERDELEN, type Uiterlijk } from '../family/uiterlijk.ts';
import { Avatar } from './tekening/Avatar.tsx';
import { haarRand } from './tekening/hoeden.tsx';

const NAAM: Record<string, Record<string, string>> = {
  hoofd: { rond: 'Rond', ovaal: 'Ovaal', lang: 'Lang', breed: 'Breed', hart: 'Hartvormig', hoekig: 'Hoekig', smal: 'Smal', vierkant: 'Vierkant', peer: 'Peervormig' },
  kapsel: { kaal: 'Kaal', dun: 'Dun, opzij', kort: 'Kort', scheiding: 'Scheiding', achterover: 'Achterover', knotje: 'Klein knotje', kuif: 'Kuif', slordig: 'Slordig', stekels: 'Stekels', golven: 'Golvend', krullen: 'Krullen', warrig: 'Warrig halflang', bob: 'Halflang', schouder: 'Schuine pony', lang: 'Lang', steil: 'Lang en steil', staart: 'Staart', vlecht: 'Vlecht', knot: 'Knot', millimeter: 'Millimeters', monnik: 'Kale kruin', opgeschoren: 'Opgeschoren', vetkuif: 'Vetkuif', hanenkam: 'Hanenkam', matje: 'Matje', emo: 'Voor één oog', bloempot: 'Bloempot', pony: 'Rechte pony', afro: 'Afro', dreads: 'Dreadlocks', langekrullen: 'Lange krullen', hogestaart: 'Hoge staart', tweestaart: 'Twee staartjes', tweeknotjes: 'Twee knotjes', tweevlechten: 'Twee vlechten' },
  kettingvorm: { hanger: 'Hanger', fijn: 'Fijn', parels: 'Parels' },
  wenkbrauwen: { dun: 'Dun', dik: 'Dik', recht: 'Recht', boog: 'Gebogen', borstel: 'Borstels', boos: 'Boos', bezorgd: 'Bezorgd', door: 'Doorlopend' },
  ogen: { punt: 'Klein', open: 'Open', amandel: 'Met oogkleur', zwaar: 'Met wimpers', smal: 'Lachend', groot: 'Groot', slaperig: 'Slaperig', knipoog: 'Knipoog', kraal: 'Kraalogen' },
  neus: { klein: 'Klein', dop: 'Rond', recht: 'Recht', rechtrond: 'Recht en rond', breed: 'Breed', spits: 'Spits', haak: 'Haakneus', wip: 'Wipneus', lang: 'Lang', knobbel: 'Knobbel' },
  mond: { lach: 'Glimlach', tanden: 'Brede lach', grijns: 'Grijns', lippen: 'Volle lippen', klein: 'Klein', recht: 'Neutraal', duckface: 'Duckface', tong: 'Tong uit', spleetje: 'Spleetje', scheef: 'Scheef', pruil: 'Pruilend', zoen: 'Zoen' },
  bril: { rond: 'Rond', kat: 'Vlinder', recht: 'Recht', zacht: 'Zachte hoeken', metaal: 'Dun metaal', groot: 'Groot', zeshoek: 'Zeshoek', lees: 'Leesbril', piloot: 'Pilotenbril', zon: 'Zonnebril', hartjes: 'Hartjes', sterren: 'Sterren', driedee: '3D-bril', ski: 'Skibril', duikbril: 'Duikbril', zwembril: 'Zwembril' },
  baard: { snorretje: 'Snorretje', snor: 'Snor', stoppels: 'Stoppels', baard: 'Kort', vol: 'Vol', sik: 'Sik', ring: 'Ringbaard', lang: 'Lange baard', vlechtbaard: 'Gevlochten', krulsnor: 'Krulsnor', walrus: 'Walrussnor', bakkebaarden: 'Bakkebaarden' },
  kleding: { trui: 'Trui', noors: 'Wintertrui', rits: 'Trui met rits', sport: 'Sportshirt', overhemd: 'Overhemd', streep: 'Streepshirt', vest: 'Vest', jasje: 'Jasje', jas: 'Witte jas', boswachter: 'Boswachter', brandweer: 'Brandweer', verpleging: 'Verpleging', hoodie: 'Hoodie', training: 'Trainingsjack', spencer: 'Spencer', jurk: 'Ronde hals', tshirt: 'T-shirt', polo: 'Polo', coltrui: 'Coltrui', ruit: 'Geruit', hawaii: 'Hawaï', bloemetjes: 'Bloemetjes', tuinbroek: 'Tuinbroek', leer: 'Leren jack', regenjas: 'Regenjas', trenchcoat: 'Trenchcoat', badjas: 'Badjas', tuniek: 'Tuniek', voetbal: 'Voetbal', wielrenner: 'Wielrenner', judo: 'Judo', kok: 'Kok', politie: 'Politie', bouwvakker: 'Bouwvakker', piloot: 'Piloot', smoking: 'Smoking', piraat: 'Piraat', tovenaar: 'Tovenaar', superheld: 'Superheld', vampier: 'Vampier', astronaut: 'Astronaut', ridder: 'Harnas', koninklijk: 'Mantel', prinses: 'Prinses', kerst: 'Kerst', cowboy: 'Cowboy', clown: 'Clown', skelet: 'Skelet', mummie: 'Mummie', dierenpak: 'Dierenpak', duikpak: 'Duikpak', badpak: 'Badpak', streepbadpak: 'Gestreept badpak', zwemshirt: 'Zwemshirt', zwembroek: 'Met handdoek' },
  hoed: { kapitein: 'Kapitein', strohoed: 'Strohoed', vilthoed: 'Vilthoed', pet: 'Pet', helm: 'Brandweerhelm', petachter: 'Pet achterstevoren', zonneklep: 'Zonneklep', muts: 'Muts', bontmuts: 'Bontmuts', baret: 'Baret', bolhoed: 'Bolhoed', hogehoed: 'Hoge hoed', vissershoed: 'Vissershoedje', zuidwester: 'Zuidwester', cowboy: 'Cowboyhoed', sombrero: 'Sombrero', detective: 'Detective', fez: 'Fez', tulband: 'Tulband', hoofddoek: 'Hoofddoek', bandana: 'Bandana', badmuts: 'Badmuts', koksmuts: 'Koksmuts', politie: 'Politiepet', bouwhelm: 'Bouwhelm', fietshelm: 'Fietshelm', afgestudeerd: 'Geslaagd', feesthoed: 'Feesthoedje', kerstmuts: 'Kerstmuts', propeller: 'Propellerpet', kroon: 'Kroon', piraat: 'Piraat', tovenaar: 'Tovenaar', heks: 'Heks', viking: 'Viking', ridder: 'Ridder', astronaut: 'Astronaut', duikkap: 'Duikkap', nar: 'Nar', beer: 'Beer', kat: 'Kat', konijn: 'Konijn', kikker: 'Kikker', haai: 'Haai', dino: 'Dino', eenhoorn: 'Eenhoorn', koe: 'Koe', pinguin: 'Pinguïn' },
  versiering: { strik: 'Strik', haarband: 'Haarband', zweetband: 'Zweetband', speldje: 'Speldje', bloem: 'Bloem', bloemenkrans: 'Bloemenkrans', tiara: 'Tiara', zonnebril: 'Zonnebril in het haar', oorwarmers: 'Oorwarmers', veer: 'Band met veer', kattenoren: 'Kattenoren', konijnenoren: 'Konijnenoren', muizenoren: 'Muizenoren', duivelshoorns: 'Hoorntjes', gewei: 'Gewei', aureool: 'Aureool', antennes: 'Antennes' },
  extra: { pleister: 'Pleister', moedervlek: 'Moedervlek', litteken: 'Litteken', ooglapje: 'Ooglapje', monocle: 'Monocle', heldenmasker: 'Heldenmasker', mondkapje: 'Mondkapje', clownsneus: 'Clownsneus', snorharen: 'Snorharen', tijger: 'Tijger', strepen: 'Strepen', sterren: 'Sterren', vampiertanden: 'Vampiertanden', pijp: 'Pijp', lolly: 'Lolly', roos: 'Roos', snorkel: 'Snorkel' },
};
const HOED: readonly string[] = ONDERDELEN.hoed;
/** Wat een kostuum vervangt. */
const KAAL: Partial<Uiterlijk> = { hoed: undefined, hoedkleur: undefined, versiering: undefined, versieringkleur: undefined, extra: undefined, rugzak: undefined, headset: undefined };
const GROEPEN = ['Hoofd', 'Haar', 'Ogen', 'Neus en mond', 'Bril en baard', 'Kleding', 'Hoed', 'Versiering', 'Verkleden', 'Achtergrond'] as const;

export function Avatarmaker({ u, zet, familie, id }: { u: Uiterlijk; zet: (u: Uiterlijk) => void; familie: Familie; id: string }) {
  const [groep, setGroep] = useState<(typeof GROEPEN)[number]>('Hoofd');
  const [vorige, setVorige] = useState<Uiterlijk | null>(null);
  const pas = (d: Partial<Uiterlijk>) => { setVorige(null); zet({ ...u, ...d }); };

  /** Elke keuze laat het eigen gezicht zien met alleen dat onderdeel veranderd. */
  const vorm = (titel: string, k: keyof typeof ONDERDELEN, geen?: string, alleen?: readonly string[]) => {
    const opties: (string | undefined)[] = [...(geen ? [undefined] : []), ...(alleen ?? ONDERDELEN[k])];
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
  const kleur = (titel: string, k: 'huid' | 'haar' | 'kleur' | 'hoedkleur' | 'versieringkleur' | 'oogkleur' | 'oorbel' | 'ketting' | 'achtergrond', lijst: readonly (readonly [string, string])[], geen?: string) => {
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
      {groep === 'Haar' && <>{u.hoed && haarRand(u.hoed) > 100 && <p className="klein">Het haar zit nu helemaal onder de {NAAM.hoed![u.hoed]!.toLowerCase()}.</p>}{vorm('Kapsel', 'kapsel')}{kleur('Haarkleur, ook voor de baard', 'haar', HAAR)}</>}
      {groep === 'Ogen' && <>{vorm('Ogen', 'ogen')}{u.ogen === 'amandel' && kleur('Oogkleur', 'oogkleur', OOG)}{u.hoed && haarRand(u.hoed) >= 28 && haarRand(u.hoed) < 100 ? <p className="klein">De wenkbrauwen zitten nu onder de hoed.</p> : vorm('Wenkbrauwen', 'wenkbrauwen')}</>}
      {groep === 'Neus en mond' && <>{vorm('Neus', 'neus')}{vorm('Mond', 'mond')}{u.baard === 'vol' && <p className="klein">Achter een volle baard zie je weinig van de mond.</p>}</>}
      {groep === 'Bril en baard' && <>{vorm('Bril', 'bril', 'Geen')}{vorm('Baard', 'baard', 'Geen')}</>}
      {groep === 'Kleding' && <>{vorm('Kleding', 'kleding')}{kleur('Kleur', 'kleur', STOF)}{kleur('Oorbellen', 'oorbel', STOF, 'Geen')}{kleur('Ketting', 'ketting', SIERAAD, 'Geen')}{u.ketting && vorm('Soort ketting', 'kettingvorm')}</>}
      {groep === 'Hoed' && <>{u.hoed && kleur('Kleur', 'hoedkleur', STOF)}{vorm('Hoeden, petten en mutsen', 'hoed', 'Geen', HOED.slice(0, HOED.indexOf('koksmuts')))}{vorm('Beroepen en verkleden', 'hoed', undefined, HOED.slice(HOED.indexOf('koksmuts'), HOED.indexOf('beer')))}{vorm('Dieren', 'hoed', undefined, HOED.slice(HOED.indexOf('beer')))}<div className="instellingen">{schakel('headset', 'Headset')}{schakel('rugzak', 'Rugzak')}</div></>}
      {groep === 'Versiering' && <>{vorm('Op het gezicht', 'extra', 'Niets')}{u.hoed ? <p className="klein">Versiering in het haar zie je alleen zonder hoed.</p> : <>{vorm('In het haar', 'versiering', 'Niets')}{u.versiering && u.versiering !== 'zonnebril' && kleur('Kleur', 'versieringkleur', STOF)}</>}</>}
      {groep === 'Verkleden' && (
        <Blok titel="Een heel kostuum in één keer">
          <div className="vormen">
            {KOSTUUMS.map((c) => {
              // De bril van een vorig kostuum gaat af, de eigen bril blijft op.
              const nieuw = { ...u, ...KAAL, bril: (vorige ?? u).bril, ...c.u };
              return <button key={c.naam} onClick={() => { setVorige(vorige ?? u); zet(nieuw); }}><Avatar u={nieuw} /><span>{c.naam}</span></button>;
            })}
          </div>
          <p className="klein">Het gezicht en het haar blijven hetzelfde. Spijt? Tik onderaan op “Zet terug”.</p>
        </Blok>
      )}
      {groep === 'Achtergrond' && <>{kleur('Eigen kleur', 'achtergrond', GROND)}<p className="klein">De kleine foto’s op het bord herken je aan deze kleur. Kies er een die nog niemand heeft.</p></>}
      <div className="knoppen onderaan">
        <button className="knop rustig" onClick={() => { setVorige(vorige ?? u); zet(willekeurigUiterlijk(`${Date.now()}`, u.achtergrond)); }}>Verras me</button>
        {vorige && <button className="knop rustig" onClick={() => { zet(vorige); setVorige(null); }}>Zet terug</button>}
      </div>
    </div>
  );
}
const Blok = ({ titel, children }: { titel: string; children: ReactNode }) => <section role="group" aria-label={titel}><h3>{titel}</h3>{children}</section>;
