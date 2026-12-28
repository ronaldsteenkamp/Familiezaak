import { useEffect, useState, type ReactNode } from 'react';
import { actueel } from '../family/bezetting.ts';
import type { Familie } from '../family/model.ts';
import { verdeelRollen, watOntbreekt } from '../family/rolverdeling.ts';
import { langeDag } from '../spel/dag.ts';
import { noteer } from '../opslag/scorebord.ts';
import { alle, ruimOp, verwijder, type Instellingen } from '../opslag/opslag.ts';
import { kaartVan, tijdTekst, type Spel } from '../spel/spel.ts';
import { Kaartje } from './Bord.tsx';
import { ICOON, maakCast, Paneel, spelVerhaal, useDatum } from './hulp.tsx';
import { Installeer, InstalleerStrook } from './Installeer.tsx';
import { InstellingenLijst } from './Instellingen.tsx';
import { KiesZaak, locatienamen, type Plek } from './KiesZaak.tsx';
import { maakSpel, nieuweSeed } from './maakSpel.ts';
import { Regels } from './Speelscherm.tsx';
import { Avatar } from './tekening/Avatar.tsx';
import { isVanVandaag, Vandaag, type Dagbron } from './Vandaag.tsx';

export type Bron = 'eigen' | 'pakket' | 'demo';
/** `bekend`: iedereen die nog in de familie zit, of null bij de demofamilie. Anderen verdwijnen uit oude zaken. */
export function Album({ familie, bron, dagbron, versteBron, bekend, melding, bord, naarMeedoen, open, uitleg, naarFamilie, naarMaken, naarHuizen, instellingen, zetInstellingen }: { familie: Familie; bron: Bron; dagbron: Dagbron; versteBron: () => Promise<Dagbron>; bekend: ReadonlySet<string> | null; melding: string; bord: ReactNode; naarMeedoen: () => void; naarFamilie: () => void; naarMaken: () => void; naarHuizen: () => void; open: (id: string) => void; uitleg: () => void; instellingen: Instellingen; zetInstellingen: (i: Instellingen) => void }) {
  const [spellen, setSpellen] = useState<Spel[] | null>(null);
  const [plek, setPlek] = useState<Plek>({ locatie: 'woonboot', n: 7, toon: 'moord' });
  const { n } = plek;
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState('');
  const [menu, setMenu] = useState(false);
  const [weg, setWeg] = useState<Spel | null>(null);
  const datum = useDatum();
  const herlaad = () => void (bekend ? ruimOp(bekend) : Promise.resolve()).then(alle).then((l) => {
    // Vangnet: is de app gesloten vlak na het oplossen, dan telt de score alsnog mee.
    for (const s of l) noteer(s, s.gewijzigd);
    setSpellen(l.filter((s) => s.id !== 'uitleg'));
  });
  useEffect(herlaad, [bekend]);

  const FOTO = locatienamen(familie);
  const ontbreekt = watOntbreekt(familie, n);
  const titel = (s: Spel) => spelVerhaal(s, maakCast(actueel(s.bezetting, familie)).namen).titel;
  const start = async () => {
    setBezig(true);
    setFout('');
    try {
      const beurt = Math.floor(Date.now() / 1000) % 100_000;
      open(await maakSpel({ familie, ...plek, rollen: verdeelRollen(familie, n, beurt, 'los'), seed: nieuweSeed() }));
    } catch {
      setFout('Deze zaak kon niet worden gemaakt. Probeer het nog een keer.');
      setBezig(false);
    }
  };

  const dossier = (s: Spel) => (
    <li key={s.id}>
      <button className="dossier" onClick={() => open(s.id)}>
        <span className="plaat"><Kaartje kaart={kaartVan(s)} /></span>
        <span><strong>{titel(s)}</strong><small>{s.dag && `${langeDag(s.dag.datum)} · `}{s.kaart?.naam ?? FOTO[s.zaak.locatie]}, {s.zaak.n}×{s.zaak.n} · {tijdTekst(s.seconden)}{s.klaar ? ' · opgelost' : ` · ${Object.keys(s.bord.plaatsen).length} van ${s.zaak.n} geplaatst`}</small></span>
      </button>
      <button className="weg" aria-label="Zaak verwijderen" onClick={() => setWeg(s)}>{ICOON.kruis}</button>
    </li>
  );
  const vanVandaag = (s: Spel) => isVanVandaag(s, datum, dagbron(datum).versie);
  const lopend = spellen?.filter((s) => !s.klaar && !vanVandaag(s)) ?? [];
  const dicht = spellen?.filter((s) => s.klaar && !vanVandaag(s)) ?? [];

  return (
    <main className="thuis">
      <header><h1>De Familiezaak</h1><button onClick={() => setMenu(true)} aria-label="Instellingen">{ICOON.menu}</button></header>
      {!instellingen.uitlegGezien && (
        <section className="welkom"><p><b>Nog nooit gespeeld?</b> Begin met een klein bord.</p><button className="knop" onClick={uitleg}>Start de uitleg</button></section>
      )}
      <InstalleerStrook />
      {melding && <p role="status" className="waarschuwing">{melding} <button className="link" onClick={naarMeedoen}>Vul de nieuwe code in</button></p>}
      {spellen && <Vandaag familie={familie} bron={dagbron} versteBron={versteBron} datum={datum} spellen={spellen} open={open} naarFamilie={naarFamilie} />}
      {bord}
      {lopend.length > 0 && <section><h2>Verder spelen</h2><ul className="dossiers">{lopend.map(dossier)}</ul></section>}
      <section>
        <h2>Nieuwe zaak</h2>
        <KiesZaak familie={familie} plek={plek} zet={setPlek} naarHuizen={naarHuizen} />
        <button className="knop groot" disabled={bezig || !!ontbreekt} onClick={start}>{bezig ? 'Even geduld…' : 'Open de zaak'}</button>
        {ontbreekt && <p className="waarschuwing">{ontbreekt} <button className="link" onClick={naarFamilie}>Naar de familie</button></p>}
        {fout && <p role="alert">{fout}</p>}
        <button className="link" onClick={naarMaken}>Stel zelf een zaak samen</button>
      </section>
      <section>
        <h2>De familie</h2>
        <button className="familieknop" onClick={naarFamilie}>
          <span className="rijtje">{familie.leden.slice(0, 6).map((l) => <Avatar key={l.id} u={l.uiterlijk} dichtbij />)}</span>
          <span>{bron === 'pakket' ? 'Bekijk de familie' : 'Gezichten en namen aanpassen'}</span>
        </button>
        {bron === 'demo' && <button className="link" onClick={naarMeedoen}>Ik heb een familiecode</button>}
      </section>
      {dicht.length > 0 && <section><h2>Gesloten zaken</h2><ul className="dossiers">{dicht.map(dossier)}</ul></section>}

      {menu && (
        <Paneel titel="Instellingen" sluit={() => setMenu(false)}>
          <InstellingenLijst i={instellingen} zet={zetInstellingen} />
          <button className="knop rustig" onClick={uitleg}>Speel de uitleg</button>
          <Installeer />
          <details><summary>De spelregels</summary><Regels /></details>
        </Paneel>
      )}
      {weg && (
        <Paneel titel="Zaak verwijderen?" sluit={() => setWeg(null)}>
          <p>{titel(weg)} verdwijnt van dit toestel. Dit kun je niet ongedaan maken.</p>
          <button className="knop" onClick={() => void verwijder(weg.id).then(() => { setWeg(null); herlaad(); })}>Verwijder deze zaak</button>
        </Paneel>
      )}
    </main>
  );
}
