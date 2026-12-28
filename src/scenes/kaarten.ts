import type { Kamer } from '../engine/model.ts';
import { maakKaart } from './maakKaart.ts';

/**
 * Per kaart twee tekeningen: links de kamers, rechts de voorwerpen (zie `teken` in voorwerpen.ts).
 * Gelijke tekens die elkaar raken zijn samen één voorwerp.
 */
const k = (naam: string, lidwoord: 'de' | 'het', voorzetsel: 'in' | 'op' = 'in', buiten = false): Omit<Kamer, 'id'> => ({
  naam, lidwoord, voorzetsel, buiten,
});

export const LOCATIES = {
  woonboot: {
    naam: 'Woonboot',
    kamers: {
      S: k('slaaphut', 'de'),
      U: k('stuurhut', 'de'),
      K: k('kajuit', 'de'),
      L: k('logeerhut', 'de'),
      M: k('machinekamer', 'de'),
      D: k('dek', 'het', 'op', true),
      W: k('water', 'het', 'in', true),
    },
  },
  huisA: {
    naam: 'Huis van kant A',
    kamers: {
      W: k('woonkamer', 'de'),
      K: k('keuken', 'de'),
      S: k('slaapkamer', 'de'),
      H: k('hal', 'de'),
      B: k('badkamer', 'de'),
      T: k('washok', 'het'),
    },
  },
  huisB: {
    naam: 'Huis van kant B',
    kamers: {
      W: k('woonkamer', 'de'),
      K: k('keuken', 'de'),
      S: k('slaapkamer', 'de'),
      L: k('logeerkamer', 'de'),
      H: k('hal', 'de'),
    },
  },
  tuin: {
    naam: 'Verjaardag in de tuin',
    kamers: {
      K: k('keuken', 'de'),
      T: k('terras', 'het', 'op', true),
      G: k('gazon', 'het', 'op', true),
      S: k('schuur', 'de'),
      P: k('partytent', 'de', 'in', true),
      M: k('moestuin', 'de', 'in', true),
    },
  },
  apotheek: {
    naam: 'Apotheek',
    kamers: {
      W: k('wachtruimte', 'de'),
      L: k('lab', 'het'),
      V: k('voorraadkamer', 'de'),
      K: k('kantine', 'de'),
      S: k('spreekkamer', 'de'),
      D: k('dienstkamer', 'de'),
      H: k('hal', 'de'),
    },
  },
} as const;
export type LocatieId = keyof typeof LOCATIES;

const TEKENINGEN: Record<LocatieId, string[]> = {
  woonboot: [
    `SSKKK Bp.Fs
     SSKKK B.st.
     DDDKK .hh.s
     DDDKK r..p.
     WWWWW .f.z.`,
    `SSSUUU B...wr
     SSSUUU B...K.
     KKSDDD F...hh
     KKKKDD .st...
     KKKKDD ..s..r
     WWWWWW .f..z.`,
    `SSSUUUU B...w.r
     SSSUUUU B......
     SSKKDDD ..F..hh
     KKKKDDD .st....
     KKKKDDD ..s.a.r
     WWWWWWW .f.....
     WWWWWWW .....z.`,
    `SSSKKKUU B..F..w.
     SSSKKKUU B.......
     SSSKKKUU ........
     MMMKKKUU ...s.sr.
     MMMDDDDD .v...hh.
     MMMDDDDD r......l
     WWWWWWWW .f......
     WWWWWWWW .....z..`,
    `SSSSUUUKKK B...w.r.F.
     SSSSUUUKKK B..s......
     SSSSUUUKKK ........s.
     LLLLLLKKKK hh...p.t..
     LLLLLLKKKK ...bb.....
     MMMLLLKKKK .v........
     MMMDDDDDDD r...a...Q.
     MMMDDDDDDD ....hh...r
     WWWWWDDDDD .f......l.
     WWWWWWWWWW ...z...f..`,
  ],
  huisA: [
    `WWWKK L.P.A
     WWWKK ..Lt.
     WWSSK S.y.s
     TTSSS .W..B
     TTSSS T..sB`,
    `WWWWKK P..L.A
     WWWWKK L.....
     WWHHKK S..R.t
     SSHHTT B...W.
     SSSTTT B.y..T
     SSSTTT ...W..`,
    `WWWWKKK P...A.s
     WWWWKKK .L...t.
     WWWHKKK ......s
     SSHHBBB B....W.
     SSSHBBB B.y....
     SSSTTTT ....T.W
     SSSTTTT .L.....`,
    `WWWWWKKK P...L.A.
     WWWWWKKK ......t.
     WWWWWKKK .S..s..s
     HHHHHKKK ........
     SSSHBBBB B...W...
     SSSHBBBB B.......
     SSSTTTTT ...T..W.
     SSSTTTTT .m......`,
  ],
  huisB: [
    `KKWWW E.Zkq
     KKWWW .s...
     HHWWW j..x.
     HLLLL ..M.p
     HLLLL p.MsZ`,
    `KKKWWW E..q.d
     KKKWWW ..s..C
     KKWWWW ...Z..
     HHHHWW j....Z
     LLLSSS M..H.B
     LLLSSS M..s.B`,
    `WWWWKKK q...E.s
     WWWWKKK .Z.....
     WWWWHKK d..C..s
     HHHHHLL j......
     SSSHLLL B.H..MM
     SSSSLLL B......
     SSSSLLL ....Z..`,
    `KKKKWWWW E...q..Z
     KKKKWWWW ........
     KKKKWWWW s..s..C.
     HHHHWWWW ....d...
     HHLLLLSS j......B
     LLLLLLSS .MM....B
     LLLLSSSS Z....H..
     LLLLSSSS ........`,
  ],
  tuin: [
    `KKTTT G.u.g
     KKTTT ....e
     GGGTT n..u.
     GGGSS ..O.c
     GGGSS i..i.`,
    `KKTTTT G..u.g
     KKTTTT ....e.
     GGTTSS ...u..
     GGGGSS n..O.c
     GGGGGG n...D.
     GGGGGG .oi..i`,
    `KKKTTTT G...g.u
     KKKTTTT .......
     TTTTTSS ..u....
     GGGGGSS n......
     GGGPPPP ..i.I.D
     GGGPPPP O.....u
     GGGPPPP ..i...I`,
    `KKKTTTTT ..G..g.u
     KKKTTTTT ........
     KKKTTTTT ...u....
     SSSGGGGG ....n...
     SSSGGGGG e.....O.
     PPPPGGGG I..D..O.
     PPPPGGGG ....i...
     PPPPGGGG .I....o.`,
    `KKKTTTTTSS G..u..g..e
     KKKTTTTTSS .s...u....
     KKKTTTTTSS ..........
     KKKGGGGSSS ..s.......
     MMMGGGGGGG i...nn....
     MMMGGGGGGG ..p....Q..
     MMMGGGPPPP .......u.I
     MMMGGGPPPP i..O..D...
     GGGGGGPPPP .o.O....u.
     GGGGGGPPPP .....i.I..`,
  ],
  apotheek: [
    `WWWLL 5..36
     WWWLL ..5..
     WWVVV 11.2=
     KKVVV E.2..
     KKKVV s...6`,
    `WWWWLL 5....3
     WWWWLL ..5...
     WWWVVV .11.2=
     SSSVVV s.....
     SSSVKK ...2.E
     SSSVKK 7.s..s`,
    `WWWWLLL 5.5.3.6
     WWWWLLL .......
     WWWWLLL .11.8..
     VVVHHHH 2=.....
     VVVHKKK ...7...
     VVVDDKK 2...B.s
     VVVDDKK ....B..`,
    `WWWWWLLL 5.5..3.6
     WWWWWLLL ........
     WWWWWLLL .11.....
     VVVHHHHH 2.=....7
     VVVHSSSS ....s...
     VVVHSSSS 2.......
     KKKKDDDD ....B...
     KKKKDDDD ..s.B...`,
    `WWWWWWLLLL 5.5..93..6
     WWWWWWLLLL ..........
     WWWWWWLLLL 5.......8.
     WWWWHHLLLL .11.7.....
     VVVVHHHHHH 2..=......
     VVVVHSSSSS ..........
     VVVVHSSSSS 2.0...s..s
     VVVVHKKKKK .4....E...
     DDDDDKKKKK B..s......
     DDDDDKKKKK B.....s...`,
  ],
};

export const KAARTEN = Object.entries(TEKENINGEN).flatMap(([locatie, tekeningen]) =>
  tekeningen.map((t) => maakKaart(locatie, LOCATIES[locatie as LocatieId].kamers, t)),
);

export function zoekKaart(locatie: string, n: number) {
  const kaart = KAARTEN.find((x) => x.locatie === locatie && x.n === n);
  if (!kaart) throw new Error(`geen kaart van ${locatie} in ${n}x${n}`);
  return kaart;
}
