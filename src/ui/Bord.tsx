import { memo, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { Feit, Kaart } from '../engine/model.ts';
import { isBegaanbaar, soortOp } from '../engine/rules.ts';
import { autoKruisjes, wieStaatOp, type Bord as BordStand } from '../spel/spel.ts';
import { benoem } from '../text/aanwijzingen.ts';
import { kamernamen } from './kamernamen.ts';
import { useCast } from './hulp.tsx';
import { AvatarTekening, INKT } from './tekening/Avatar.tsx';
import { vloer } from './tekening/Vloeren.tsx';
import { VoorwerpTekening } from './tekening/Voorwerpen.tsx';

export const RAND = 9;

/** Vloeren: verandert niet tijdens het spelen. Los van de meubels, zodat oplichten eronder kan. */
const Vloer = memo(function Vloer({ kaart, id }: { kaart: Kaart; id: string }) {
  const { n, kamerVan } = kaart;
  return (
    <>
      <defs>
        {kaart.kamers.map((k, i) => {
          const v = vloer(kaart, i);
          return (
            <pattern key={k.id} id={`${id}v${i}`} width="100" height="100" patternUnits="userSpaceOnUse">
              <rect width="100" height="100" fill={v.kleur} />
              {v.patroon}
            </pattern>
          );
        })}
      </defs>
      {kamerVan.map((k, c) => (
        <rect key={c} x={(c % n) * 100} y={Math.floor(c / n) * 100} width="100.5" height="100.5" fill={`url(#${id}v${k})`} />
      ))}
      <path d={Array.from({ length: n - 1 }, (_, x) => `M${x * 100 + 100} 0V${n * 100}M0 ${x * 100 + 100}H${n * 100}`).join('')} stroke={INKT} strokeWidth="1.8" opacity="0.38" />
    </>
  );
});

const Meubels = memo(function Meubels({ kaart }: { kaart: Kaart }) {
  const { n, kamerVan } = kaart;
  const kamer = (r: number, k: number) => (r >= 0 && k >= 0 && r < n && k < n ? kamerVan[r * n + k]! : -1);
  return (
    <>
      {kaart.voorwerpen.map((v, i) => {
        const r = v.cellen.map((c) => Math.floor(c / n));
        const k = v.cellen.map((c) => c % n);
        const [r0, k0] = [Math.min(...r), Math.min(...k)];
        return (
          <g key={i} transform={`translate(${k0 * 100} ${r0 * 100})`}>
            <VoorwerpTekening soort={v.soort} breed={Math.max(...k) - k0 + 1} hoog={Math.max(...r) - r0 + 1} />
          </g>
        );
      })}
      <Muren kaart={kaart} kamer={kamer} />
    </>
  );
});

function Muren({ kaart, kamer }: { kaart: Kaart; kamer: (r: number, k: number) => number }) {
  const { n } = kaart;
  let binnen = '';
  let buiten = '';
  for (let r = 0; r <= n; r++)
    for (let k = 0; k <= n; k++) {
      const hier = kamer(r, k);
      const boven = kamer(r - 1, k);
      const links = kamer(r, k - 1);
      if (k < n && hier !== boven) hier >= 0 && boven >= 0 ? (binnen += `M${k * 100} ${r * 100}h100`) : (buiten += `M${k * 100} ${r * 100}h100`);
      if (r < n && hier !== links) hier >= 0 && links >= 0 ? (binnen += `M${k * 100} ${r * 100}v100`) : (buiten += `M${k * 100} ${r * 100}v100`);
    }
  return (
    <>
      <path d={binnen} stroke={INKT} strokeWidth="10" strokeLinecap="square" />
      <path d={buiten} stroke={INKT} strokeWidth="13" strokeLinecap="square" />
      {kaart.openingen.map((o) => (
        <g key={`${o.as}${o.r},${o.k}`} transform={`translate(${o.k * 100} ${o.r * 100})${o.as === 'v' ? ' rotate(90)' : ''}`}>
          {o.soort === 'raam' && <rect x="18" y="-7" width="64" height="14" fill="#cfe2e4" stroke={INKT} strokeWidth="3" />}
          {o.soort !== 'raam' && (
            <>
              <rect x="22" y="-9" width="56" height="18" fill="#f3eee4" />
              <path d="M22 -11V11M78 -11V11" stroke={INKT} strokeWidth="6" />
              {o.soort === 'deur' ? <path d="M30 0H70" stroke="#96603f" strokeWidth="8" /> : <path d="M34 -7V7M44 -7V7M56 -7V7M66 -7V7M28 0H72" stroke="#76925a" strokeWidth="5" />}
            </>
          )}
        </g>
      ))}
    </>
  );
}

const Namen = memo(function Namen({ kaart }: { kaart: Kaart }) {
  return (
    <g>
      {kamernamen(kaart).map((p) => (
        <g key={p.kamer} transform={`translate(${p.x} ${p.y})${p.staand ? ` translate(0 ${p.breed}) rotate(-90)` : ''}`}>
          <rect width={p.breed} height={p.hoog} fill="#f9f6ef" stroke={INKT} strokeWidth="1.8" />
          <text x={p.breed / 2} y={p.hoog * 0.76} textAnchor="middle" className="kamernaam" fontSize={p.letter}>{kaart.kamers[p.kamer]!.naam}</text>
        </g>
      ))}
    </g>
  );
});

/** De plattegrond met kamernamen, om op te tekenen. */
export function Plattegrond({ kaart }: { kaart: Kaart }) {
  const id = useId();
  return <><Vloer kaart={kaart} id={id} /><Meubels kaart={kaart} /><Namen kaart={kaart} /></>;
}
/** Alleen de plattegrond, voor de foto's in het album. */
export function Kaartje({ kaart }: { kaart: Kaart }) {
  const id = useId();
  return (
    <svg viewBox={`-${RAND} -${RAND} ${kaart.n * 100 + 18} ${kaart.n * 100 + 18}`} aria-hidden="true">
      <Vloer kaart={kaart} id={id} />
      <Meubels kaart={kaart} />
    </svg>
  );
}

export type Licht = { cellen: Set<number>; personen: string[] };
/** Welke vakjes en personen horen bij deze aanwijzingen? */
export function licht(kaart: Kaart, feiten: Feit[]): Licht {
  const cellen = new Set<number>();
  const personen: string[] = [];
  for (const f of feiten) {
    for (let c = 0; c < kaart.n ** 2; c++) {
      if ('kamer' in f && kaart.kamers[kaart.kamerVan[c]!]!.id === f.kamer) cellen.add(c);
      if ('soort' in f && soortOp(kaart, c) === f.soort) cellen.add(c);
      if (f.type === 'rij' && Math.floor(c / kaart.n) === f.rij) cellen.add(c);
      if (f.type === 'kolom' && c % kaart.n === f.kolom) cellen.add(c);
    }
    if ('met' in f) personen.push(f.met);
    if ('van' in f) personen.push(f.van);
  }
  return { cellen, personen };
}

type Props = {
  kaart: Kaart;
  bord: BordStand;
  gekozen: string | null;
  autoKruis: boolean;
  licht: Licht;
  /** Vakjes die een hint of de uitleg aanwijst. */
  wijs?: Set<number>;
  /** Vinger vasthouden en schuiven om te richten, in plaats van tikken en lang drukken. */
  richten: boolean;
  opRicht?: (cel: number | null) => void;
  opTik: (cel: number) => void;
  opLang: (cel: number) => void;
};

export function Bord({ kaart, bord, gekozen, autoKruis, licht: l, wijs, richten, opRicht, opTik, opLang }: Props) {
  const { lid } = useCast();
  const id = useId();
  const { n } = kaart;
  const vlak = useRef<HTMLDivElement>(null);
  const druk = useRef<{ cel: number; x: number; y: number; klok: ReturnType<typeof setTimeout> | undefined; klaar: boolean } | null>(null);
  const [vinger, setVinger] = useState<number | null>(null);
  const [focus, setFocus] = useState(0);
  const auto = useMemo(() => (autoKruis ? autoKruisjes(bord, n) : new Set<number>()), [bord, n, autoKruis]);

  const celBij = (e: PointerEvent) => {
    const v = vlak.current!.getBoundingClientRect();
    const maat = n * 100 + 2 * RAND;
    const k = Math.floor((((e.clientX - v.left) / v.width) * maat - RAND) / 100);
    const r = Math.floor((((e.clientY - v.top) / v.height) * maat - RAND) / 100);
    // Een klein stukje over de rand telt nog als het buitenste vakje.
    const klem = (x: number) => (x === -1 ? 0 : x === n ? n - 1 : x);
    return klem(r) >= 0 && klem(r) < n && klem(k) >= 0 && klem(k) < n ? klem(r) * n + klem(k) : null;
  };
  const richt = (c: number | null) => {
    setVinger(c);
    if (richten) opRicht?.(c);
  };
  const stop = () => {
    clearTimeout(druk.current?.klok);
    druk.current = null;
    richt(null);
  };
  const omlaag = (e: PointerEvent) => {
    if (e.button || !e.isPrimary) return stop();
    const cel = celBij(e);
    if (cel === null) return;
    vlak.current!.setPointerCapture(e.pointerId);
    const d = { cel, x: e.clientX, y: e.clientY, klaar: false, klok: undefined as ReturnType<typeof setTimeout> | undefined };
    if (!richten)
      d.klok = setTimeout(() => {
        d.klaar = true;
        setVinger(null);
        opLang(cel);
      }, 420);
    druk.current = d;
    richt(cel);
  };
  const schuif = (e: PointerEvent) => {
    const d = druk.current;
    if (!d || d.klaar) return;
    if (richten) {
      const cel = celBij(e);
      if (cel !== vinger) richt(cel);
    } else if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) stop();
  };
  const omhoog = (e: PointerEvent) => {
    const d = druk.current;
    const cel = celBij(e);
    stop();
    if (!d || d.klaar) return;
    if (richten) cel !== null && opTik(cel);
    else opTik(d.cel);
  };
  const toets = (e: KeyboardEvent) => {
    const stap = { ArrowUp: -n, ArrowDown: n, ArrowLeft: focus % n ? -1 : 0, ArrowRight: focus % n < n - 1 ? 1 : 0 }[e.key];
    if (stap !== undefined) {
      e.preventDefault();
      const naar = focus + stap;
      if (naar < 0 || naar >= n * n) return;
      setFocus(naar);
      vlak.current!.querySelectorAll('button')[naar]!.focus();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) (e.shiftKey ? opLang : opTik)(focus);
    }
  };

  const groot = n >= 10;
  const maat = n >= 8 ? 41 : 38;
  const plekVan = (c: number) => `translate(${(c % n) * 100} ${Math.floor(c / n) * 100})`;
  const omschrijving = (c: number) => {
    const soort = soortOp(kaart, c);
    const wie = wieStaatOp(bord, c);
    const notes = Object.keys(bord.notities).filter((p) => bord.notities[p]!.includes(c)).map((p) => lid(p).naam);
    return [
      `rij ${Math.floor(c / n) + 1}, kolom ${(c % n) + 1}`,
      kaart.kamers[kaart.kamerVan[c]!]!.naam,
      soort && benoem(kaart, soort).naam,
      !isBegaanbaar(kaart, c) && 'hier kan niemand staan',
      wie ? `${lid(wie).naam} staat hier` : bord.kruisjes.includes(c) ? 'kruisje' : auto.has(c) ? 'weggestreept' : notes.length && `notities: ${notes.join(', ')}`,
    ].filter(Boolean).join(', ');
  };

  return (
    <div className="bordvak">
      <svg viewBox={`-${RAND} -${RAND} ${n * 100 + 2 * RAND} ${n * 100 + 2 * RAND}`} aria-hidden="true">
        <defs><clipPath id={`${id}munt`}><circle cx="50" cy="50" r="46" /></clipPath></defs>
        <Vloer kaart={kaart} id={id} />
        {[...l.cellen].map((c) => <rect key={c} width="100" height="100" transform={plekVan(c)} fill="#f6df6e" fillOpacity="0.8" />)}
        <Meubels kaart={kaart} />
        {[...l.cellen].map((c) => <rect key={c} x="5" y="5" width="90" height="90" transform={plekVan(c)} fill="none" stroke="#f6df6e" strokeWidth="7" />)}
        <Namen kaart={kaart} />

        {[...auto].filter((c) => !bord.kruisjes.includes(c) && isBegaanbaar(kaart, c)).map((c) => (
          <g key={c} transform={plekVan(c)} fill="none" strokeLinecap="round" data-auto={c}>
            <path d="M39 41l22 22m0-22l-22 22" stroke="#fff" strokeWidth="10" opacity="0.65" />
            <path d="M39 41l22 22m0-22l-22 22" stroke={INKT} strokeWidth="4.5" opacity="0.75" />
          </g>
        ))}
        {bord.kruisjes.map((c) => (
          <g key={c} transform={plekVan(c)} fill="none" strokeLinecap="round" data-kruis={c}>
            <path d="M28 34l44 38m1-41l-46 42" stroke="#fff" strokeWidth="16" opacity="0.65" />
            <path d="M28 34l44 38m1-41l-46 42" stroke={INKT} strokeWidth="9" />
          </g>
        ))}

        {Array.from({ length: n * n }, (_, c) => c).map((c) => {
          if (auto.has(c) || wieStaatOp(bord, c)) return null;
          // Volgorde van de kaartjes, zodat een notitie nooit van plek wisselt met een ander.
          const wie = Object.keys(bord.notities).filter((p) => bord.plaatsen[p] === undefined && bord.notities[p]!.includes(c));
          if (!wie.length) return null;
          if (groot)
            return (
              <g key={c} transform={plekVan(c)}>
                {wie.slice(0, 9).map((p, i) => (
                  <circle key={p} data-notitie={p} cx={24 + (i % 3) * 27} cy={78 - Math.floor(i / 3) * 27} r={p === gekozen ? 14 : 11.5} fill={lid(p).uiterlijk.achtergrond} stroke={p === gekozen ? '#fff' : INKT} strokeWidth={p === gekozen ? 6 : 4.5} />
                ))}
              </g>
            );
          const zichtbaar = wie.length > 4 ? wie.slice(0, 3) : wie;
          return (
            <g key={c} transform={plekVan(c)}>
              {zichtbaar.map((p, i) => {
                const x = i % 2 ? 91 - maat : 10;
                const y = i < 2 ? 91 - maat : 87 - 2 * maat;
                return (
                  <g key={p} data-notitie={p}>
                    <svg x={x} y={y} width={maat} height={maat} viewBox="12 5 76 76"><AvatarTekening u={lid(p).uiterlijk} klein /></svg>
                    <rect x={x} y={y} width={maat} height={maat} fill="none" stroke={INKT} strokeWidth="4" />
                    {p === gekozen && <rect x={x - 4} y={y - 4} width={maat + 8} height={maat + 8} fill="none" stroke="#fff" strokeWidth="5" />}
                  </g>
                );
              })}
              {wie.length > 4 && <text x={91 - maat / 2} y={87 - maat - maat * 0.25} textAnchor="middle" className="kamernaam meer" fontSize={maat * 0.7}>+{wie.length - 3}</text>}
            </g>
          );
        })}

        {Object.entries(bord.plaatsen).map(([p, c]) => (
          <g key={p} transform={`${plekVan(c)} translate(${groot ? 6 : 12} ${groot ? 6 : 12}) scale(${groot ? 0.88 : 0.76})`} data-persoon={p}>
            <g clipPath={`url(#${id}munt)`}><AvatarTekening u={lid(p).uiterlijk} klein={groot} /></g>
            <circle cx="50" cy="50" r="46" fill="none" stroke={INKT} strokeWidth="7" />
            {(p === gekozen || l.personen.includes(p)) && <circle cx="50" cy="50" r="53" fill="none" stroke={p === gekozen ? '#fff' : '#f6df6e'} strokeWidth="7" />}
          </g>
        ))}

        {wijs && [...wijs].map((c) => <rect key={c} className="wijs" x="6" y="6" width="88" height="88" transform={plekVan(c)} fill="none" stroke="#fff" strokeWidth="9" />)}
        {vinger !== null && richten && (
          <path d={`M0 ${Math.floor(vinger / n) * 100}h${n * 100}v100h-${n * 100}ZM${(vinger % n) * 100} 0h100v${n * 100}h-100Z`} fill="#fff" opacity="0.42" />
        )}
        {vinger !== null && <rect x="4" y="4" width="92" height="92" transform={plekVan(vinger)} fill="none" stroke="#fff" strokeWidth="8" />}
      </svg>
      <div
        ref={vlak}
        className={`vlak ${richten ? 'richten' : ''}`}
        role="grid"
        aria-label={`Plattegrond, ${n} bij ${n} vakjes`}
        style={{ gridTemplateColumns: `repeat(${n}, 1fr)`, padding: `${(RAND / (n * 100 + 18)) * 100}%` }}
        onPointerDown={omlaag}
        onPointerMove={schuif}
        onPointerUp={omhoog}
        onPointerCancel={stop}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={toets}
      >
        {Array.from({ length: n * n }, (_, c) => (
          // Een schermlezer stuurt een klik zonder aanwijzer (detail 0).
          <button key={c} type="button" role="gridcell" data-cel={c} tabIndex={c === focus ? 0 : -1} aria-label={omschrijving(c)} onFocus={() => setFocus(c)} onClick={(e) => e.detail === 0 && opTik(c)} />
        ))}
      </div>
    </div>
  );
}
