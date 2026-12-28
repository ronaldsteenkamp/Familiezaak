import type { ReactNode } from 'react';
import { INKT } from './inkt.tsx';
import { NIEUW_REKBAAR, NIEUWE_SPULLEN } from './spullen.tsx';

// Eén vakje is 100 eenheden. Lijnen zijn 3,2 dik; `diep` maakt ze dikker aan de schaduwkant.
const i = { stroke: INKT, strokeWidth: 3.2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

/** Liggende of staande basisvorm van voorwerpen van twee vakjes. De rest is 1 bij 1. */
const BASIS: Record<string, [number, number]> = { bed: [1, 2], hangmat: [2, 1], bank: [2, 1], logeermatras: [1, 2], balie: [2, 1], divan: [2, 1], treinbank: [2, 1], saunabank: [2, 1], slaapzak: [1, 2], luchtbed: [1, 2] };

/** Voorwerpen die meegroeien met het aantal vakjes. */
const REKBAAR: Record<string, (b: number, h: number) => ReactNode> = {
  ...NIEUW_REKBAAR,
  kleed: (b, h) => (
    <>
      <path d={Array.from({ length: Math.round(h / 16) - 1 }, (_, x) => `M4 ${16 + x * 16}H${b - 4}`).join('')} stroke={INKT} strokeWidth="4" />
      <rect {...i} x="12" y="10" width={b - 24} height={h - 20} fill="#cb5c4b" />
      <rect x="22" y="20" width={b - 44} height={h - 40} fill="none" stroke="#e6b855" strokeWidth="6" />
      <path {...i} strokeWidth="2.6" fill="#468c8a" d={`M${b / 2} ${h / 2 - 18}l18 18l-18 18l-18 -18Z`} />
    </>
  ),
  trampoline: (b, h) => (
    <>
      <rect {...i} x="7" y="7" width={b - 14} height={h - 14} rx="43" fill="#395080" />
      <rect {...i} x="19" y="19" width={b - 38} height={h - 38} rx="31" fill="#484254" />
      <path d={`M34 ${h / 2}q${b / 2 - 34} ${-h / 5} ${b - 68} 0`} stroke="#938da3" strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="13" y="13" width={b - 26} height={h - 26} rx="37" fill="none" stroke="#fbf7ee" strokeWidth="5" strokeDasharray="4 13" />
    </>
  ),
  picknickkleed: (b, h) => (
    <>
      <rect {...i} x="9" y="9" width={b - 18} height={h - 18} fill="#fbf7ee" />
      <path d={Array.from({ length: Math.round((b - 18) / 20) }, (_, x) => (x % 2 ? '' : `M${20 + x * 20} 12V${h - 12}`)).join('')} stroke="#cb5c4b" strokeWidth="13" opacity="0.6" />
      <path d={Array.from({ length: Math.round((h - 18) / 20) }, (_, x) => (x % 2 ? '' : `M12 ${20 + x * 20}H${b - 12}`)).join('')} stroke="#cb5c4b" strokeWidth="13" opacity="0.6" />
      <rect {...i} x="9" y="9" width={b - 18} height={h - 18} fill="none" />
      <path {...i} fill="#bf8054" d={`M${b - 54} ${h - 46}h34v22h-34Z`} />
      <path {...i} strokeWidth="2.6" fill="none" d={`M${b - 48} ${h - 46}q11 -18 22 0`} />
    </>
  ),
};

const VOORWERP: Record<string, ReactNode> = {
  ...NIEUWE_SPULLEN,
  bed: (
    <>
      <rect {...i} x="12" y="10" width="76" height="178" rx="8" fill="#9e6544" />
      <rect {...i} x="19" y="22" width="62" height="160" rx="6" fill="#fbf3e0" />
      <rect {...i} x="26" y="28" width="48" height="32" rx="10" fill="#fbf7ee" />
      <path {...i} fill="#395080" d="M19 82H81V176Q81 182 75 182H25Q19 182 19 176Z" />
      <path d="M36 98V180M50 98V180M64 98V180M21 116H79M21 138H79M21 160H79" stroke="#e6b855" strokeWidth="4" />
      <path {...i} fill="#9dc4d2" d="M19 78H81V98H19Z" />
    </>
  ),
  stuurwiel: (
    <>
      <path {...i} fill="#9e6544" d="M14 10H86V30Q86 38 78 38H22Q14 38 14 30Z" />
      <circle cx="30" cy="23" r="6" fill="#fbf3e0" stroke={INKT} strokeWidth="2.6" />
      <circle cx="70" cy="23" r="6" fill="#97b864" stroke={INKT} strokeWidth="2.6" />
      {[0, 45, 90, 135].map((h) => (
        <g key={h} transform={`rotate(${h} 50 56)`}>
          <path stroke={INKT} strokeWidth="11.4" strokeLinecap="round" d="M50 20V92" />
          <path stroke="#bf8054" strokeWidth="6" strokeLinecap="round" d="M50 20V92" />
        </g>
      ))}
      <circle cx="50" cy="56" r="23" fill="none" stroke={INKT} strokeWidth="12.4" />
      <circle cx="50" cy="56" r="23" fill="none" stroke="#bf8054" strokeWidth="7" />
      <circle {...i} cx="50" cy="56" r="8" fill="#e6b855" />
    </>
  ),
  kapiteinsstoel: (
    <>
      <rect {...i} x="9" y="34" width="16" height="42" rx="8" fill="#484254" />
      <rect {...i} x="75" y="34" width="16" height="42" rx="8" fill="#484254" />
      <rect {...i} x="22" y="16" width="56" height="58" rx="16" fill="#cb5c4b" />
      <path {...i} fill="#a54335" d="M14 74Q50 60 86 74V84Q86 92 76 92H24Q14 92 14 84Z" />
      <path {...i} strokeWidth="2.6" fill="none" d="M36 34H64M36 48H64" />
    </>
  ),
  fluitketel: (
    <>
      <rect {...i} x="11" y="11" width="78" height="78" rx="6" fill="#edeee9" />
      <path {...i} fill="none" d="M11 74H89" />
      {[25, 42, 58, 75].map((x) => <circle key={x} cx={x} cy="82" r="3.500" fill={INKT} />)}
      <circle {...i} cx="69" cy="55" r="11" fill="#484254" />
      <path {...i} fill="#cb5c4b" d="M58 36L80 18L87 27L66 48Z" />
      <path stroke={INKT} strokeWidth="9.4" strokeLinecap="round" fill="none" d="M24 60C6 44 12 18 36 17" />
      <path stroke="#bf8054" strokeWidth="4" strokeLinecap="round" fill="none" d="M24 60C6 44 12 18 36 17" />
      <circle {...i} cx="45" cy="45" r="23" fill="#cb5c4b" />
      <circle {...i} strokeWidth="2.6" cx="45" cy="45" r="13" fill="#e5957c" />
      <circle cx="45" cy="45" r="5" fill={INKT} />
    </>
  ),
  tafel: (
    <>
      <circle {...i} cx="50" cy="50" r="41" fill="#fbf3e0" />
      <circle cx="50" cy="50" r="33" fill="none" stroke="#cb5c4b" strokeWidth="6" strokeDasharray="8 7" />
      <circle {...i} cx="42" cy="44" r="13" fill="#395080" />
      <circle cx="42" cy="44" r="7" fill="#6e4c3b" />
      <path {...i} fill="#e6b855" d="M57 58L74 54L70 71Z" />
    </>
  ),
  stoel: (
    <>
      <rect {...i} x="20" y="26" width="60" height="58" rx="9" fill="#bf8054" />
      <rect {...i} x="29" y="37" width="42" height="38" rx="7" fill="#97b864" />
      <rect {...i} x="15" y="12" width="70" height="17" rx="8" fill="#9e6544" />
    </>
  ),
  boeien: (
    <>
      {[[56, 57], [45, 44]].map(([x, y]) => (
        <g key={x} transform={`rotate(${x} ${x} ${y})`}>
          <circle cx={x} cy={y} r="21" fill="none" stroke={INKT} strokeWidth="21.4" />
          <circle cx={x} cy={y} r="21" fill="none" stroke="#fbf7ee" strokeWidth="15" />
          <circle cx={x} cy={y} r="21" fill="none" stroke="#cb5c4b" strokeWidth="15" strokeDasharray="16.493" />
        </g>
      ))}
    </>
  ),
  hangmat: (
    <>
      <path {...i} fill="none" d="M14 50L46 20M14 50L46 80M14 50H46M186 50L154 20M186 50L154 80M186 50H154" />
      <path {...i} fill="#fbf3e0" d="M46 17Q100 32 154 17V83Q100 68 46 83Z" />
      <path fill="#468c8a" d="M60 23Q74 26 84 26V74Q74 74 60 77ZM116 26Q128 26 140 23V77Q128 74 116 74Z" />
      <path fill="#e6b855" d="M93 26H107V74H93Z" />
      <path {...i} fill="none" d="M46 17Q100 32 154 17V83Q100 68 46 83Z" />
      <circle {...i} cx="13" cy="50" r="8" fill="#9e6544" />
      <circle {...i} cx="187" cy="50" r="8" fill="#9e6544" />
    </>
  ),
  flamingo: (
    <>
      <path {...i} fill="#e38a9c" d="M80 66L95 58L93 78Z" />
      <ellipse {...i} cx="52" cy="64" rx="36" ry="27" fill="#eaa8b4" />
      <ellipse {...i} cx="56" cy="65" rx="16" ry="10" fill="#6db0c5" />
      <path stroke={INKT} strokeWidth="15.4" strokeLinecap="round" fill="none" d="M24 58C10 40 18 20 34 22" />
      <path stroke="#eaa8b4" strokeWidth="9" strokeLinecap="round" fill="none" d="M24 58C10 40 18 20 34 22" />
      <path {...i} fill="#fbf3e0" d="M40 14L56 22Q60 34 51 38Q48 30 38 31Z" />
      <path fill={INKT} d="M55 24Q60 34 51 38Q49 31 48 29Z" />
      <circle cx="35" cy="21" r="3.500" fill={INKT} />
    </>
  ),
  zwaan: (
    <>
      <path {...i} fill="#fbf7ee" d="M18 62C22 44 44 46 56 48L92 36C94 62 82 88 52 88C30 88 16 80 18 62Z" />
      <path {...i} strokeWidth="2.6" fill="none" d="M46 62Q62 70 80 56M50 74Q62 78 74 70" />
      <path stroke={INKT} strokeWidth="17.4" strokeLinecap="round" fill="none" d="M28 66C16 50 38 42 32 24" />
      <path stroke="#fbf7ee" strokeWidth="11" strokeLinecap="round" fill="none" d="M28 66C16 50 38 42 32 24" />
      <path {...i} fill="#df9346" d="M27 18L6 25L26 32Z" />
      <path {...i} strokeWidth="5" d="M24 15L36 21" />
      <circle cx="32" cy="24" r="3.200" fill={INKT} />
      <path {...i} stroke="#cb5c4b" fill="none" d="M46 10L42 18M58 14L50 21M60 27L51 28" />
    </>
  ),
  bank: (
    <>
      <rect {...i} x="9" y="10" width="182" height="34" rx="12" fill="#386e6b" />
      <rect {...i} x="28" y="34" width="72" height="50" rx="9" fill="#468c8a" />
      <rect {...i} x="100" y="34" width="72" height="50" rx="9" fill="#468c8a" />
      <rect {...i} x="9" y="26" width="22" height="62" rx="10" fill="#386e6b" />
      <rect {...i} x="169" y="26" width="22" height="62" rx="10" fill="#386e6b" />
      <path {...i} fill="#e6b855" d="M40 40L66 44L62 70L36 66Z" />
    </>
  ),
  plant: (
    <>
      <circle {...i} cx="50" cy="52" r="24" fill="#bf8054" />
      {[0, 72, 144, 216, 288].map((h) => (
        <g key={h} transform={`rotate(${h} 50 52)`}>
          <path {...i} fill="#6f9951" d="M50 52C34 38 36 18 50 8C64 18 66 38 50 52Z" />
          <path stroke="#b0cf82" strokeWidth="3.5" d="M50 42V20" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  kast: (
    <>
      <rect {...i} x="8" y="14" width="84" height="72" rx="4" fill="#bf8054" />
      <rect {...i} x="17" y="23" width="29" height="54" fill="#d59f71" />
      <rect {...i} x="54" y="23" width="29" height="54" fill="#d59f71" />
      <circle cx="40" cy="50" r="4.5" fill={INKT} />
      <circle cx="60" cy="50" r="4.5" fill={INKT} />
    </>
  ),
  hond: (
    <>
      <path {...i} fill="#bf8054" d="M68 66C84 64 92 54 88 44C96 56 92 74 74 78Z" />
      <ellipse {...i} cx="54" cy="66" rx="28" ry="22" fill="#d6a774" />
      <path {...i} fill="#d6a774" d="M22 34C22 18 34 12 44 12S66 18 66 34C66 52 56 60 44 60S22 52 22 34Z" />
      <path {...i} fill="#885b3d" d="M26 18C12 16 8 34 14 48C24 46 28 34 30 24ZM62 18C76 16 80 34 74 48C64 46 60 34 58 24Z" />
      <circle cx="36" cy="34" r="4" fill={INKT} />
      <circle cx="52" cy="34" r="4" fill={INKT} />
      <path fill={INKT} d="M37 43H51L44 51Z" />
      <path {...i} strokeWidth="2.6" fill="#df847c" d="M40 54H48V60Q44 66 40 60Z" />
    </>
  ),
  kat: (
    <>
      <path {...i} fill="none" strokeWidth="15" d="M70 78C92 78 92 54 80 44" /><path d="M70 78C92 78 92 54 80 44" fill="none" stroke="#78727a" strokeWidth="6" strokeLinecap="round" />
      <path {...i} fill="#918c94" d="M24 88C18 64 30 52 46 52S76 64 70 88Z" />
      <path {...i} fill="#918c94" d="M20 36L18 10L34 20H56L72 10L70 36C70 52 58 60 45 60S20 52 20 36Z" />
      <path d="M45 20V30M36 21V28M54 21V28" stroke="#645f69" strokeWidth="5" strokeLinecap="round" />
      <path d="M29 38Q34 32 39 38M51 38Q56 32 61 38" stroke={INKT} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path fill="#e6a4ae" d="M40 44H50L45 50Z" /><path d="M8 42L24 44M8 52L24 49M82 42L66 44M82 52L66 49" stroke={INKT} strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
  konijn: (
    <>
      <circle {...i} cx="80" cy="74" r="10" fill="#fbf7ee" />
      <ellipse {...i} cx="52" cy="72" rx="28" ry="19" fill="#d4b797" />
      <path {...i} fill="#d4b797" d="M34 36C20 22 22 4 32 6S44 24 44 34ZM54 34C54 20 60 2 70 6S70 26 60 38Z" />
      <path d="M35 14L40 28M64 14L58 28" stroke="#e6a4ae" strokeWidth="6" strokeLinecap="round" />
      <ellipse {...i} cx="47" cy="47" rx="22" ry="18" fill="#d4b797" />
      <circle cx="39" cy="44" r="3.800" fill={INKT} /><circle cx="56" cy="44" r="3.800" fill={INKT} />
      <path fill="#e6a4ae" stroke={INKT} strokeWidth="2.6" d="M43 51H52L47.500 56Z" /><path {...i} strokeWidth="2.6" fill="#fbf7ee" d="M43 60H52V67H43Z" />
    </>
  ),
  papegaai: (
    <>
      <path {...i} strokeWidth="9" d="M14 84H86" /><path d="M14 84H86" stroke="#bf8054" strokeWidth="4" />
      <path {...i} fill="#395080" d="M54 68L78 94L62 96L44 74Z" />
      <path {...i} fill="#cb5c4b" d="M28 34C28 16 40 8 52 8S74 18 74 40S66 80 48 80S28 56 28 34Z" />
      <path {...i} fill="#e6b855" d="M56 38C76 40 78 62 62 74C52 66 50 50 56 38Z" /><path {...i} strokeWidth="2.6" fill="#395080" d="M62 56C74 58 72 70 62 74C57 68 57 62 62 56Z" />
      <path fill="#fbf7ee" d="M32 24C40 18 50 22 48 34C44 42 34 40 32 34Z" /><circle cx="41" cy="29" r="4" fill={INKT} />
      <path {...i} fill="#484254" d="M31 26C14 24 12 40 20 48C22 42 26 42 32 40Z" />
      <path {...i} strokeWidth="2.6" d="M42 80V87M52 80V87" />
    </>
  ),
  schildpad: (
    <>
      {[[24, 26], [70, 26], [24, 78], [70, 78]].map(([x, y]) => <ellipse key={`${x}${y}`} {...i} cx={x} cy={y} rx="11" ry="9" fill="#adc978" />)}
      <path {...i} fill="#adc978" d="M72 40C84 34 95 42 95 52S84 70 72 64Z" />
      <circle cx="86" cy="46" r="3.200" fill={INKT} /><circle cx="86" cy="58" r="3.200" fill={INKT} />
      <ellipse {...i} cx="46" cy="52" rx="34" ry="31" fill="#6d8b50" />
      <path {...i} strokeWidth="2.6" fill="#97b864" d="M34 38H58L67 52L58 66H34L25 52Z" />
      <path {...i} strokeWidth="2.6" d="M34 38L26 27M58 38L66 28M67 52H79M58 66L66 77M34 66L26 77M25 52H13" />
    </>
  ),
  loopplank: (
    <>
      <path d="M22 4V96M78 4V96" stroke={INKT} strokeWidth="9.4" />
      <path d="M22 4V96M78 4V96" stroke="#fbf3e0" strokeWidth="4" strokeDasharray="8 6" />
      {[14, 35, 56, 77].map((y) => <rect {...i} key={y} x="16" y={y - 4} width="68" height="16" fill="#d59f71" />)}
    </>
  ),
  anker: (
    <>
      <path stroke={INKT} strokeWidth="15.4" strokeLinecap="round" fill="none" d="M50 30V80M32 42H68M18 58C20 78 34 84 50 84S80 78 82 58" />
      <path stroke="#949ca5" strokeWidth="9" strokeLinecap="round" fill="none" d="M50 30V80M32 42H68M18 58C20 78 34 84 50 84S80 78 82 58" />
      <circle cx="50" cy="20" r="9" fill="none" stroke={INKT} strokeWidth="11.4" />
      <circle cx="50" cy="20" r="9" fill="none" stroke="#949ca5" strokeWidth="6" />
      <path stroke="#e6b855" strokeWidth="6" fill="none" strokeLinecap="round" d="M58 16Q76 6 90 18" />
    </>
  ),
  viskrat: (
    <>
      <rect {...i} x="9" y="16" width="82" height="68" rx="5" fill="#395080" />
      <rect {...i} x="18" y="25" width="64" height="50" fill="#e1ecee" />
      {[[24, 38, '#df9346'], [30, 60, '#949ca5']].map(([x, y, kl]) => (
        <g key={y as number} transform={`translate(${x} ${y})`}>
          <path {...i} strokeWidth="2.6" fill={kl as string} d="M0 0C10 -12 26 -12 34 0L46 -8V8L34 0C26 12 10 12 0 0Z" />
          <circle cx="10" cy="-2" r="2.6" fill={INKT} />
        </g>
      ))}
    </>
  ),
  luieStoel: (
    <>
      <rect {...i} x="28" y="70" width="44" height="23" rx="8" fill="#7c563e" />
      <rect {...i} x="24" y="26" width="52" height="50" rx="9" fill="#a07150" />
      <path {...i} fill="#7c563e" d="M14 14Q50 2 86 14V32Q50 24 14 32Z" />
      <rect {...i} x="9" y="26" width="19" height="52" rx="9" fill="#7c563e" />
      <rect {...i} x="72" y="26" width="19" height="52" rx="9" fill="#7c563e" />
      <path {...i} fill="#e6b855" d="M34 36H66V56H34Z" />
      <path {...i} strokeWidth="2.6" d="M34 81H66" />
    </>
  ),
  yogamat: (
    <>
      <rect {...i} x="18" y="16" width="64" height="76" fill="#a57bb4" />
      <rect {...i} x="13" y="7" width="74" height="17" rx="8" fill="#805991" />
      <path {...i} strokeWidth="2.6" fill="none" d="M20 15q5 -5 9 0" stroke="#e2cde5" />
      <path stroke="#e2cde5" strokeWidth="5" strokeLinecap="round" fill="none" d="M50 38V54M50 54L34 72M50 54L66 72M34 46H66" />
      <circle cx="50" cy="34" r="6" fill="#e2cde5" />
    </>
  ),
  trapje: (
    <>
      <path {...i} fill="#e6b855" d="M20 90L30 10H70L80 90H66L62 26H38L34 90Z" />
      {[24, 44, 64].map((y, x) => <rect {...i} key={y} x={27 - x * 3} y={y} width={46 + x * 6} height="13" fill="#fbf3e0" />)}
      <rect {...i} x="25" y="8" width="50" height="14" rx="3" fill="#cb5c4b" />
    </>
  ),
  massagestoel: (
    <>
      <rect {...i} x="22" y="12" width="56" height="76" rx="18" fill="#484254" />
      <rect {...i} x="31" y="19" width="38" height="17" rx="8" fill="#e6a4ae" />
      <path {...i} strokeWidth="2.6" fill="none" stroke="#e6a4ae" d="M34 48q8 -8 16 0t16 0M34 62q8 -8 16 0t16 0" />
      <path stroke={INKT} strokeWidth="2.6" strokeLinecap="round" fill="none" d="M12 30q-6 8 0 16t0 16M88 30q6 8 0 16t0 16" />
    </>
  ),
  airfryer: (
    <>
      <path {...i} fill="#484254" d="M18 30C18 14 30 9 50 9S82 14 82 30V80Q82 90 72 90H28Q18 90 18 80Z" />
      <circle {...i} cx="50" cy="28" r="10" fill="#97b864" />
      <path {...i} strokeWidth="2.6" d="M50 28L56 22" />
      <rect {...i} x="26" y="46" width="48" height="34" rx="6" fill="#645d71" />
      <rect {...i} x="40" y="56" width="20" height="30" rx="7" fill="#cb5c4b" />
    </>
  ),
  spelletjestoren: (
    <>
      <rect {...i} x="14" y="74" width="72" height="17" fill="#395080" />
      <rect {...i} x="22" y="57" width="68" height="17" fill="#cb5c4b" transform="rotate(-3 50 65)" />
      <rect {...i} x="9" y="40" width="66" height="17" fill="#e6b855" transform="rotate(4 50 48)" />
      <rect {...i} x="25" y="23" width="60" height="16" fill="#468c8a" transform="rotate(-7 50 31)" />
      <path {...i} fill="#fbf7ee" d="M30 5L47 4L48 21L31 22Z" />
      <circle cx="35" cy="9" r="2.8" fill={INKT} />
      <circle cx="43" cy="17" r="2.8" fill={INKT} />
      <circle cx="39" cy="13" r="2.8" fill={INKT} />
    </>
  ),
  wasmand: (
    <>
      <path {...i} fill="#e1c48f" d="M12 40H88L80 90H20Z" />
      <path stroke={INKT} strokeWidth="2.6" d="M32 48L35 84M50 48V84M68 48L65 84M17 62H83" />
      <path {...i} fill="#cb5c4b" d="M16 40V20Q16 12 24 12H34V26L46 34V42H22Z" />
      <path {...i} fill="#fbf7ee" d="M46 42V16H62V28L76 36Q80 42 74 44Z" />
      <path stroke="#395080" strokeWidth="5" d="M46 22H62" />
      <path {...i} fill="#97b864" d="M70 40V24H84V34L92 40V46H72Z" />
    </>
  ),
  piano: (
    <>
      <path {...i} fill="#393545" d="M8 90V44C8 18 26 8 44 8C62 8 62 28 76 32C88 36 92 44 92 54V90Z" />
      <path {...i} strokeWidth="2.6" fill="none" stroke="#766f8c" d="M20 56V44C20 28 30 20 42 20" />
      <rect {...i} x="8" y="68" width="84" height="22" fill="#fbf7ee" />
      <path stroke={INKT} strokeWidth="2.6" d="M20 68V90M32 68V90M44 68V90M56 68V90M68 68V90M80 68V90" />
      <path stroke={INKT} strokeWidth="5.5" d="M20 68V80M32 68V80M56 68V80M68 68V80M80 68V80" />
    </>
  ),
  robotstofzuiger: (
    <>
      <circle {...i} cx="48" cy="52" r="36" fill="#edeee9" />
      <path {...i} fill="#484254" d="M16 36C24 20 36 16 48 16S72 20 80 36Z" />
      <circle {...i} cx="48" cy="56" r="11" fill="#cb5c4b" />
      <path {...i} strokeWidth="2.6" d="M43 51L53 61M53 51L43 61" />
      <path {...i} fill="#e6b855" d="M62 74L94 64L96 78L70 90Z" />
      <path stroke={INKT} strokeWidth="2.6" d="M74 72L78 84M84 69L88 80" />
    </>
  ),
  zitzak: (
    <>
      <path {...i} fill="#df9346" d="M12 60C8 36 28 10 52 10C78 10 94 36 90 62C88 84 70 90 50 90S14 82 12 60Z" />
      <path {...i} fill="#f1b774" d="M28 60C26 44 38 32 52 32S76 44 74 60C70 72 32 72 28 60Z" />
      <path {...i} strokeWidth="2.6" fill="none" d="M52 10V22M32 20L38 30M72 20L66 30" />
    </>
  ),
  hometrainer: (
    <>
      <path stroke={INKT} strokeWidth="11.4" strokeLinecap="round" d="M50 18V84M24 88H76M30 16H70" />
      <path stroke="#949ca5" strokeWidth="6" strokeLinecap="round" d="M50 18V84M24 88H76M30 16H70" />
      <circle {...i} cx="50" cy="40" r="19" fill="#cb5c4b" />
      <circle {...i} cx="50" cy="40" r="8" fill="#fbf3e0" />
      <rect {...i} x="14" y="34" width="17" height="11" rx="4" fill="#484254" />
      <rect {...i} x="69" y="42" width="17" height="11" rx="4" fill="#484254" />
      <path {...i} fill="#484254" d="M38 64H62L57 84H43Z" />
    </>
  ),
  schommelstoel: (
    <>
      <path stroke={INKT} strokeWidth="10.4" strokeLinecap="round" fill="none" d="M18 10C10 36 10 64 18 90M82 10C90 36 90 64 82 90" />
      <path stroke="#bf8054" strokeWidth="5" strokeLinecap="round" fill="none" d="M18 10C10 36 10 64 18 90M82 10C90 36 90 64 82 90" />
      <rect {...i} x="22" y="34" width="56" height="46" rx="8" fill="#e6a4ae" />
      <path stroke="#fbf7ee" strokeWidth="5" d="M27 50H73M27 64H73" />
      <path {...i} fill="#9e6544" d="M20 14H80V32H20Z" />
      <path {...i} strokeWidth="2.6" d="M35 14V32M50 14V32M65 14V32" />
    </>
  ),
  logeermatras: (
    <>
      <rect {...i} x="11" y="10" width="78" height="180" rx="13" fill="#edeee9" />
      <path d="M22 78V180M39 78V180M61 78V180M78 78V180" stroke="#9dc4d2" strokeWidth="6" />
      <rect {...i} x="22" y="22" width="56" height="34" rx="12" fill="#fbf7ee" />
      <path {...i} fill="#97b864" d="M11 104H89V176Q89 190 76 190H24Q11 190 11 176Z" />
      <path {...i} strokeWidth="2.6" fill="none" d="M24 122q13 10 26 0t26 0M24 152q13 10 26 0t26 0" stroke="#6f9951" />
    </>
  ),
  koffiezetapparaat: (
    <>
      <path {...i} fill="#484254" d="M16 12H74V28H34V74H80V90H16Z" />
      <rect {...i} x="24" y="17" width="12" height="7" fill="#97b864" strokeWidth="2.6" />
      <path {...i} fill="#e1ecee" d="M42 40H74L78 72H38Z" />
      <path fill="#6e4c3b" d="M42 54H73L76 69H40Z" />
      <path {...i} fill="none" d="M76 44Q92 46 88 58Q86 66 78 64" />
      <path {...i} fill="#cb5c4b" d="M42 32H70V40H42Z" />
    </>
  ),
  aquarium: (
    <>
      <rect {...i} x="8" y="18" width="84" height="66" rx="5" fill="#6db0c5" />
      <path fill="#ecd39b" d="M11 70Q30 62 50 70T89 68V81H11Z" />
      <path {...i} strokeWidth="2.6" fill="none" stroke="#457b4a" d="M20 74q-6 -12 2 -20t0 -18M30 74q5 -9 0 -16" />
      <path {...i} strokeWidth="2.6" fill="#df9346" d="M42 46C50 34 64 34 70 46L82 37V56L70 47C64 58 50 58 42 46Z" />
      <circle cx="51" cy="44" r="2.8" fill={INKT} />
      <circle cx="40" cy="30" r="4" fill="none" stroke="#fbf7ee" strokeWidth="3" />
      <rect {...i} x="8" y="11" width="84" height="13" rx="4" fill="#484254" />
    </>
  ),
  kapstok: (
    <>
      <circle {...i} cx="50" cy="50" r="40" fill="#9e6544" />
      <path {...i} fill="#395080" d="M50 46L20 14L8 40L18 62Z" />
      <path {...i} fill="#cb5c4b" d="M52 46L46 6L78 10L86 34Z" />
      <path {...i} fill="#e6b855" d="M54 50L94 42L92 72L72 86Z" />
      <path {...i} fill="#468c8a" d="M50 54L68 92L36 95L18 76Z" />
      <circle {...i} cx="50" cy="50" r="10" fill="#d59f71" />
    </>
  ),
  platenspeler: (
    <>
      <rect {...i} x="8" y="12" width="84" height="76" rx="7" fill="#bf8054" />
      <circle {...i} cx="42" cy="50" r="29" fill="#393545" />
      <circle cx="42" cy="50" r="20" fill="none" stroke="#766f8c" strokeWidth="3" />
      <circle {...i} cx="42" cy="50" r="9" fill="#cb5c4b" />
      <circle {...i} cx="80" cy="24" r="6" fill="#fbf3e0" />
      <path {...i} strokeWidth="7" fill="none" d="M80 24V56L64 68" />
      <path stroke="#fbf3e0" strokeWidth="3" fill="none" d="M80 28V56L66 66" />
    </>
  ),
  puzzel: (
    <>
      <rect {...i} x="8" y="12" width="84" height="76" fill="#fbf3e0" />
      <path {...i} strokeWidth="2.6" fill="#6db0c5" d="M8 12H50V24q12 -5 12 6t-12 6V50H36q5 12 -6 12t-6 -12H8Z" />
      <path {...i} strokeWidth="2.6" fill="#97b864" d="M8 50H24q-5 12 6 12t6 -12H50V88H8Z" />
      <path {...i} strokeWidth="2.6" fill="#e6b855" d="M62 58L84 52L89 72L78 75q3 9 -4 10t-7 -8Z" />
      <circle {...i} strokeWidth="2.6" cx="25" cy="28" r="7" fill="#e6b855" />
    </>
  ),
  tuinstoel: (
    <>
      <rect {...i} x="18" y="26" width="64" height="60" rx="8" fill="#fbf7ee" />
      <path stroke="#468c8a" strokeWidth="8" d="M30 31V82M43 31V82M57 31V82M70 31V82" />
      <rect {...i} x="18" y="26" width="64" height="60" rx="8" fill="none" />
      <rect {...i} x="12" y="10" width="76" height="17" rx="8" fill="#fbf7ee" />
      <rect {...i} x="9" y="34" width="12" height="40" rx="6" fill="#fbf7ee" />
      <rect {...i} x="79" y="34" width="12" height="40" rx="6" fill="#fbf7ee" />
    </>
  ),
  opblaasbad: (
    <>
      <circle {...i} cx="50" cy="50" r="42" fill="#e6b855" />
      <circle cx="50" cy="50" r="36" fill="none" stroke="#cb5c4b" strokeWidth="9" strokeDasharray="18.85" />
      <circle {...i} cx="50" cy="50" r="29" fill="#6db0c5" />
      <path stroke="#cce7ed" strokeWidth="5" strokeLinecap="round" fill="none" d="M32 48q7 -7 14 0t14 0M44 64q7 -7 14 0" />
      <path {...i} strokeWidth="2.6" fill="#f8ee87" d="M58 38q8 -12 14 0q0 10 -14 8Z" />
    </>
  ),
  barbecue: (
    <>
      <path stroke={INKT} strokeWidth="6.5" strokeLinecap="round" d="M22 80L14 94M78 80L86 94" />
      <circle {...i} cx="50" cy="50" r="39" fill="#484254" />
      <circle {...i} cx="50" cy="50" r="30" fill="#cf7149" />
      <path stroke={INKT} strokeWidth="2.6" d="M30 28V72M43 22V78M57 22V78M70 28V72" />
      <path {...i} fill="#9e6544" d="M27 38Q48 26 60 34L58 44Q44 38 32 48Z" />
      <path {...i} fill="#df847c" d="M40 62Q58 50 74 58L72 68Q58 62 46 72Z" />
    </>
  ),
  taart: (
    <>
      <circle {...i} cx="50" cy="50" r="42" fill="#edeee9" />
      <circle {...i} cx="50" cy="50" r="32" fill="#efbec6" />
      <circle cx="50" cy="50" r="25" fill="none" stroke="#fbf7ee" strokeWidth="8" strokeDasharray="1 14.7" strokeLinecap="round" />
      {[[42, 44], [60, 48], [48, 62]].map(([x, y]) => (
        <g key={x}>
          <path stroke={INKT} strokeWidth="7.4" strokeLinecap="round" d={`M${x} ${y}v-14`} />
          <path stroke="#6db0c5" strokeWidth="4" strokeLinecap="round" d={`M${x} ${y}v-14`} />
          <circle cx={x} cy={y! - 21} r="5" fill="#e6b855" stroke={INKT} strokeWidth="2.6" />
        </g>
      ))}
    </>
  ),
  tuinkabouter: (
    <>
      <path {...i} fill="#395080" d="M22 90C22 68 34 58 50 58S78 68 78 90Z" />
      <circle {...i} cx="50" cy="48" r="19" fill="#eec7a6" />
      <path {...i} fill="#fbf7ee" d="M30 50C34 54 42 55 50 55S66 54 70 50C72 70 62 82 50 82S28 70 30 50Z" />
      <path {...i} fill="#cb5c4b" d="M26 42C32 24 42 10 56 5C62 18 70 30 74 42C60 36 40 36 26 42Z" />
      <circle cx="43" cy="46" r="2.8" fill={INKT} />
      <circle cx="57" cy="46" r="2.8" fill={INKT} />
      <circle {...i} strokeWidth="2.6" cx="50" cy="53" r="5" fill="#df847c" />
    </>
  ),
  kratje: (
    <>
      <rect {...i} x="9" y="14" width="82" height="72" rx="6" fill="#cb5c4b" />
      <rect {...i} x="17" y="22" width="66" height="56" fill="#87383e" />
      {[31, 50, 69].flatMap((x) => [37, 63].map((y) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r="9" fill={x === 50 ? '#97b864' : '#df9346'} stroke={INKT} strokeWidth="2.6" />
          <circle cx={x} cy={y} r="3" fill="#fbf3e0" />
        </g>
      )))}
    </>
  ),
  tentpaal: (
    <>
      <path stroke={INKT} strokeWidth="2.6" d="M50 50L12 14M50 50L88 86M50 50L88 14M50 50L12 86" />
      <path {...i} fill="#e6b855" d="M6 8L22 8L14 24ZM78 8L94 8L86 24ZM6 78L22 78L14 94ZM78 78L94 78L86 94Z" />
      <circle {...i} cx="50" cy="50" r="22" fill="#edeee9" />
      <path fill="#cb5c4b" d="M50 50V30A20 20 0 0 1 70 50ZM50 50V70A20 20 0 0 1 30 50Z" />
      <circle {...i} cx="50" cy="50" r="22" fill="none" />
      <circle {...i} strokeWidth="2.6" cx="50" cy="50" r="6" fill="#fbf7ee" />
    </>
  ),
  cadeauberg: (
    <>
      <rect {...i} x="8" y="48" width="44" height="42" fill="#cb5c4b" />
      <path stroke="#e6b855" strokeWidth="8" d="M30 51V87M11 69H49" />
      <rect {...i} x="52" y="56" width="40" height="34" fill="#468c8a" />
      <path stroke="#fbf7ee" strokeWidth="7" d="M72 59V87" />
      <rect {...i} x="28" y="20" width="46" height="36" fill="#e6b855" />
      <path stroke="#82679c" strokeWidth="8" d="M51 23V53M31 38H71" />
      <path {...i} fill="#82679c" d="M51 20C38 4 26 12 34 20ZM51 20C64 4 76 12 68 20Z" />
    </>
  ),
  // Apotheek
  balie: (
    <>
      <path {...i} fill="#bf8054" d="M8 22H192V74Q192 82 184 82H16Q8 82 8 74Z" />
      <path {...i} fill="#eee6d6" d="M8 22H192V50H8Z" />
      <rect {...i} strokeWidth="2.6" x="26" y="12" width="40" height="28" rx="3" fill="#484254" />
      <path d="M33 21H52M33 29H45" stroke="#b1d8e2" strokeWidth="4" strokeLinecap="round" />
      <path {...i} strokeWidth="2.6" fill="#fbf7ee" d="M120 26L148 22L152 42L124 45Z" />
      <path d="M128 32L142 30" stroke={INKT} strokeWidth="2.6" strokeLinecap="round" />
      <circle {...i} strokeWidth="2.6" cx="173" cy="35" r="8" fill="#e6b855" />
      <path d="M100 58V76M91 67H109" stroke="#fbf7ee" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  ladekast: (
    <>
      <rect {...i} x="10" y="12" width="80" height="78" rx="4" fill="#9e6544" />
      {[0, 1, 2].flatMap((r) => [0, 1, 2].map((k) => (
        <g key={`${r}${k}`}>
          <rect x={17 + k * 23} y={19 + r * 22} width="20" height={r === 1 && k === 2 ? 25 : 18} fill={r === 1 && k === 2 ? '#eee6d6' : '#d6a679'} stroke={INKT} strokeWidth="2.6" />
          <circle cx={27 + k * 23} cy={(r === 1 && k === 2 ? 33 : 28) + r * 22} r="2.800" fill={INKT} />
        </g>
      )))}
    </>
  ),
  recepturentafel: (
    <>
      <rect {...i} x="8" y="14" width="84" height="74" rx="5" fill="#e0e5e5" />
      <path {...i} fill="#fbf7ee" d="M18 46H56Q56 72 37 72T18 46Z" />
      <ellipse {...i} cx="37" cy="46" rx="20" ry="7" fill="#97b864" />
      <path stroke={INKT} strokeWidth="9.4" strokeLinecap="round" d="M40 44L54 24" />
      <path stroke="#fbf7ee" strokeWidth="5" strokeLinecap="round" d="M40 44L54 24" />
      <path {...i} strokeWidth="2.6" fill="#bf8054" d="M66 44H82V74Q82 78 78 78H70Q66 78 66 74Z" />
      <rect {...i} strokeWidth="2.6" x="68" y="34" width="12" height="10" fill="#fbf7ee" />
      <path d="M69 58H79" stroke="#fbf7ee" strokeWidth="7" />
    </>
  ),
  medicijnrobot: (
    <>
      <rect {...i} x="12" y="10" width="76" height="80" rx="8" fill="#c6ccce" />
      <rect {...i} x="21" y="20" width="58" height="28" rx="4" fill="#484254" />
      <path d="M32 34h.1M68 34h.1" stroke="#9fdacc" strokeWidth="11" strokeLinecap="round" />
      <path {...i} strokeWidth="2.6" fill="#fbf3e0" d="M22 72H64V82H22Z" />
      <path {...i} fill="none" d="M44 48V58M36 66V58H52V66" />
      <circle cx="76" cy="66" r="5" fill="#cb5c4b" stroke={INKT} strokeWidth="2.6" />
    </>
  ),
  wachtstoel: (
    <>
      <path stroke={INKT} strokeWidth="5.4" strokeLinecap="round" d="M20 40V84M80 40V84" />
      <rect {...i} x="22" y="14" width="56" height="28" rx="9" fill="#3c8976" />
      <rect {...i} x="18" y="40" width="64" height="42" rx="11" fill="#51a893" />
      <path d="M32 54H68" stroke="#9fdacc" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  kruk: (
    <>
      {[0, 72, 144, 216, 288].map((h) => (
        <g key={h} transform={`rotate(${h} 50 50)`}><path stroke={INKT} strokeWidth="5.4" strokeLinecap="round" d="M50 50V13" /><circle cx="50" cy="12" r="6" fill={INKT} /></g>
      ))}
      <circle {...i} cx="50" cy="50" r="25" fill="#395080" />
      <circle cx="50" cy="50" r="16" fill="none" stroke="#6c83b0" strokeWidth="5" />
    </>
  ),
  personenweegschaal: (
    <>
      <rect {...i} x="12" y="12" width="76" height="76" rx="14" fill="#f3f3f1" />
      <path {...i} strokeWidth="2.6" fill="#fbf3e0" d="M30 40A20 20 0 0 1 70 40Z" />
      <path stroke="#cb5c4b" strokeWidth="5" strokeLinecap="round" d="M50 38L60 26" />
      <path d="M36 54V76M44 54V76M56 54V76M64 54V76" stroke="#9ca5ab" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  medicijnkoelkast: (
    <>
      <rect {...i} x="16" y="8" width="68" height="84" rx="7" fill="#fbf7ee" />
      <path {...i} fill="#b3d0db" d="M25 18H75V66H25Z" />
      <path {...i} strokeWidth="2.6" d="M25 42H75" />
      <path stroke="#cb5c4b" strokeWidth="9" d="M34 27V39M66 51V63" />
      <path stroke="#e6b855" strokeWidth="9" d="M48 27V39M36 51V63" />
      <path stroke="#fbf7ee" strokeWidth="9" d="M62 27V39M51 51V63" />
      <path stroke="#3c8976" strokeWidth="6" strokeLinecap="round" d="M50 72V86M43 79H57" />
    </>
  ),
  folderrek: (
    <>
      <path {...i} fill="#9e6544" d="M16 10H84V90H16Z" />
      {[['#e6b855', 24, 16], ['#6db0c5', 54, 16], ['#e6a4ae', 24, 48], ['#97b864', 54, 48]].map(([k, x, y]) => (
        <g key={k}><rect x={x} y={y} width="22" height="26" fill={k as string} stroke={INKT} strokeWidth="2.6" /><path d={`M${+x! + 6} ${+y! + 9}h10`} stroke={INKT} strokeWidth="2.6" /></g>
      ))}
      <path {...i} strokeWidth="2.6" d="M16 42H84M16 74H84" />
    </>
  ),
  dozen: (
    <>
      <rect {...i} x="8" y="48" width="46" height="42" fill="#d6a679" />
      <rect {...i} x="50" y="54" width="42" height="36" fill="#c18c5f" />
      <rect {...i} x="24" y="12" width="48" height="38" fill="#e5c08c" transform="rotate(-4 48 31)" />
      <path d="M48 13V28M31 49V62M71 55V67" stroke="#fbf3e0" strokeWidth="9" />
      <path d="M30 41H42M14 81H26" stroke={INKT} strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
  rolladder: (
    <>
      <path stroke={INKT} strokeWidth="13.4" strokeLinecap="round" d="M30 14V80M70 14V80" />
      <path stroke="#e6b855" strokeWidth="7" strokeLinecap="round" d="M30 14V80M70 14V80" />
      {[24, 40, 56, 72].map((y) => <g key={y}><path stroke={INKT} strokeWidth="9.4" d={`M31 ${y}H69`} /><path stroke="#f0dba6" strokeWidth="5" d={`M34 ${y}H66`} /></g>)}
      <circle {...i} strokeWidth="2.6" cx="30" cy="87" r="6" fill="#9ca5ab" /><circle {...i} strokeWidth="2.6" cx="70" cy="87" r="6" fill="#9ca5ab" />
    </>
  ),
};

export const HEEFT_TEKENING = (soort: string) => soort in VOORWERP || soort in REKBAAR;

/** Passend op het aantal vakjes en gedraaid als het voorwerp andersom ligt. */
/** Tekening van bovenaf. Een inktlaag eronder, iets naar rechtsonder, geeft dezelfde dun-dikke lijn als bij de gezichten. */
export function VoorwerpTekening(p: { soort: string; breed: number; hoog: number }) {
  return <><g className="diep" transform="translate(1.7 2.5)"><Tekening {...p} /></g><Tekening {...p} /></>;
}
function Tekening({ soort, breed, hoog }: { soort: string; breed: number; hoog: number }) {
  const rek = REKBAAR[soort];
  if (rek) return <>{rek(breed * 100, hoog * 100)}</>;
  const [b] = BASIS[soort] ?? [1, 1];
  // Kwartslag om het midden van het eerste vakje.
  return b !== breed ? (
    <g transform={breed > hoog ? 'translate(200 0) rotate(90)' : 'translate(0 200) rotate(-90)'}>{VOORWERP[soort]}</g>
  ) : (
    <>{VOORWERP[soort]}</>
  );
}
