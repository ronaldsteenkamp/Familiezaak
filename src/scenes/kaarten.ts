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
      W: { ...k('water', 'het', 'in', true), water: true },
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
  kasteel: {
    naam: 'Kasteel',
    kamers: {
      R: k('ridderzaal', 'de'),
      T: k('troonzaal', 'de'),
      O: k('torenkamer', 'de'),
      K: k('kerker', 'de'),
      E: k('keuken', 'de'),
      B: k('binnenplaats', 'de', 'op', true),
      G: { ...k('slotgracht', 'de', 'in', true), water: true },
    },
  },
  camping: {
    naam: 'Camping',
    kamers: {
      R: k('receptie', 'de'),
      W: k('wasgebouw', 'het'),
      C: k('vouwwagen', 'de'),
      V: k('voortent', 'de'),
      K: k('kampvuurplek', 'de', 'op', true),
      S: k('speelveld', 'het', 'op', true),
      M: { ...k('meertje', 'het', 'in', true), water: true },
    },
  },
  museum: {
    naam: 'Museum',
    kamers: {
      E: k('entree', 'de'),
      S: k('schilderijenzaal', 'de'),
      D: k('dinozaal', 'de'),
      W: k('museumwinkel', 'de'),
      P: k('depot', 'het'),
      B: k('beeldentuin', 'de', 'in', true),
    },
  },
  trein: {
    naam: 'Nachttrein',
    kamers: {
      L: k('locomotief', 'de'),
      R: k('restauratiewagen', 'de'),
      C: k('coupé', 'de'),
      S: k('slaapwagen', 'de'),
      B: k('bagagewagen', 'de'),
      P: k('perron', 'het', 'op', true),
    },
  },
  ruimtestation: {
    naam: 'Ruimtestation',
    kamers: {
      C: k('commandobrug', 'de', 'op'),
      L: k('lab', 'het'),
      S: k('slaapcabine', 'de'),
      K: k('kas', 'de'),
      F: k('fitnessruimte', 'de'),
      M: k('machinekamer', 'de'),
      A: k('luchtsluis', 'de'),
    },
  },
  skihut: {
    naam: 'Skihut',
    kamers: {
      G: k('gelagkamer', 'de'),
      K: k('keuken', 'de'),
      S: k('slaapzaal', 'de'),
      Z: k('sauna', 'de'),
      B: k('skiberging', 'de'),
      T: k('terras', 'het', 'op', true),
      P: k('piste', 'de', 'op', true),
    },
  },
  circus: {
    naam: 'Circus',
    kamers: {
      T: k('circustent', 'de'),
      K: k('kleedwagen', 'de'),
      S: k('stal', 'de'),
      R: k('kassa', 'de'),
      V: k('voorplein', 'het', 'op', true),
    },
  },
  boerderij: {
    naam: 'Boerderij',
    kamers: {
      W: k('woonkeuken', 'de'),
      O: k('opkamer', 'de'),
      S: k('koeienstal', 'de'),
      H: k('hooischuur', 'de'),
      E: k('erf', 'het', 'op', true),
      D: k('weiland', 'het', 'in', true),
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
  kasteel: [
    `RRRRTTT !...Y..
     RRRRTTT .......
     RRREETT .s.F.!.
     OOOEEBB B....%.
     OOOEEBB B......
     KKBBBBB s.>..%.
     GGGGGGG ..f..z.`,
    `RRRRTTTT !.....Y.
     RRRRTTTT ........
     RRRRTTTT .s..!...
     EEEOOOOO F....^.B
     EEEOOOOO ...s...B
     KKKBBBBB ...>...%
     KKKBBBBB .....%..
     GGGGGGGG ..f.....`,
    `RRRRRTTTTT !..].k..Y.
     RRRRRTTTTT .....k....
     RRRRRTTTTT .bb......!
     RRRRREEEEE .....F..t.
     OOOOEEEEEE B..^....s.
     OOOOEEEEEE B.........
     KKKKBBBBBB s.........
     KKKKBBBBBB ..$.%..>..
     KKKKBBBBBB s.....%..l
     GGGGGGGGGG ..f...z...`,
  ],
  camping: [
    `RRRWWWW t....W.
     RRRWWWW ..s....
     CCVVSSS B...n..
     CCVVSSS B.u...O
     KKKKSSS u......
     KKKKSSS ..*..i.
     MMMMMMM .f..f..`,
    `RRRRWWWW ........
     RRRRWWWW ..s...W.
     RRRRSSSS c.....n.
     CCCVSSSS B..u....
     CCCVSSSS B.......
     KKKVSSSS ......O.
     KKKKKSSS u.*....i
     MMMMMMMM ..f..f..`,
    `RRRRWWWWWW t..c...W..
     RRRRWWWWWW ..s.......
     RRRRWWWWWW s.........
     CCCCVVSSSS B..Fu.nn..
     CCCCVVSSSS B....(....
     CCCCVVSSSS ..s..(..O.
     KKKKKKSSSS .u.......O
     KKKKKKSSSS u..*.....i
     KKKKKKSSSS ....u.....
     MMMMMMMMMM ..f...f...`,
  ],
  museum: [
    `EEESSSS 5.9.[..
     EEESSSS ....5..
     DDDDSSS .~..k.[
     DDDDWWW ..6.t..
     PPDDWWW 0......
     PPBBBBB ..?....
     PPBBBBB ....?..`,
    `EEEESSSS 5..9..[.
     EEEESSSS ..5.....
     EEDDDSSS ...~....
     DDDDDSSS .6......
     DDDDDWWW [....t..
     PPPBBWWW 0.......
     PPPBBBBB ...?....
     PPPBBBBB .=..?...`,
    `EEEESSSSSS 5..9.[...[
     EEEESSSSSS ......5...
     EEEESSSSSS 5........!
     DDDDDSSSSS .~....bb..
     DDDDDSSSSS ....6.....
     DDDDDWWWWW 6......t..
     DDDDDWWWWW ..[..D.s..
     PPPPBBBBBB 0.=.?.....
     PPPPBBBBBB ..........
     PPPPBBBBBB c......?..`,
  ],
  trein: [
    `LLRRRRR {..t..t
     LLRRRRR ..s..s.
     CCCCSSS ,,..B..
     CCCCSSS ....B.j
     BBBCCSS #......
     BBBPPPP ..#.bb.
     PPPPPPP .#.....`,
    `LLRRRRRR {..t..t.
     LLRRRRRR ........
     LLRRRRRR ..s..s..
     CCCCSSSS ,,....B.
     CCCCSSSS ......B.
     BBBCCSSS #....j..
     BBBBPPPP ..#.....
     PPPPPPPP ....bb.#`,
    `LLLRRRRRRR {...t..t..
     LLLRRRRRRR ...s......
     LLLRRRRRRR ......s..F
     CCCCCSSSSS ,,......B.
     CCCCCSSSSS ....k...B.
     CCCCCSSSSS ,,....j...
     BBBBCSSSSS #.....B...
     BBBBBSSSSS ..$...B..s
     BBBBPPPPPP #.........
     PPPPPPPPPP .5..bb..#.`,
  ],
  ruimtestation: [
    `CCCCLLL :..."..
     CCCCLLL ..X....
     SSKKLLL B......
     SSKKFFF B.p...<
     MMKKFFF ...p...
     MMAAFFF R.@..H.
     MAAAAAA ...@..X`,
    `CCCCCLLL :..X..".
     CCCCCLLL ........
     SSSCCLLL B..X....
     SSSKKKFF B...p...
     MMMKKKFF .......<
     MMMKKKFF R..p....
     MMAAAAAA ...@..X.
     AAAAAAAA @.......`,
    `CCCCCCLLLL :..X..."..
     CCCCCCLLLL .....^...6
     CCCCCCLLLL X.........
     SSSSKKKLLL B...p...".
     SSSSKKKFFF B.........
     SSSSKKKFFF ..B..p.<..
     MMSSKKKFFF ..B......H
     MMMMAAAFFF R......y..
     MMMMAAAAAA ...0.@..X.
     AAAAAAAAAA .@......@.`,
  ],
  skihut: [
    `GGGGKKK }..t.F.
     GGGGKKK .s....s
     GGSSSZZ ...B...
     TTSSSZZ u..B.__
     TTBBBZZ ..|....
     PPPBBPP /...|..
     PPPPPPP ...../.`,
    `GGGGGKKK }..t....
     GGGGGKKK .s......
     GGGSSSSS ...B...B
     TTTSSSSS .u.B...B
     TTTBBZZZ u...|.__
     PPPBBZZZ ...|....
     PPPPPPPP /.......
     PPPPPPPP ...../..`,
    `GGGGGKKKKK }..t..F.A.
     GGGGGKKKKK .s........
     GGGGGKKKKK s..t.....s
     GGSSSSSZZZ ...B..B...
     TTSSSSSZZZ .u.B..B.__
     TTSSSSSZZZ ..c.......
     TTTBBBBZZZ u..|.|.o..
     PPPBBBBPPP ..........
     PPPPPPPPPP ./.....p..
     PPPPPPPPPP ....../...`,
  ],
  circus: [
    `TTTTTKK )...-..
     TTTTTKK ..O..s.
     TTTTTKK .-.....
     TTTSSSS ...%...
     RRVSSSS '....%.
     RRVVVVV s...+..
     VVVVVVV .I...I.`,
    `TTTTTKKK ).......
     TTTTTKKK ...-...s
     TTTTTKKK .O....s.
     TTTTTSSS -.....%.
     TTTSSSSS .......%
     RRVVSSSS '.......
     RRVVVVVV s...+...
     VVVVVVVV ...I....`,
    `TTTTTTKKKK )..-...j.s
     TTTTTTKKKK ......s...
     TTTTTTKKKK ..OO....c.
     TTTTTTKKKK -.....bb..
     TTTTTTSSSS ...)...%..
     TTTTSSSSSS ..........
     RRRVSSSSSS '....%...&
     RRRVVVSSSS ..s....%..
     VVVVVVVVVV .I..+...I.
     VVVVVVVVVV ......n...`,
  ],
  boerderij: [
    `WWWSSSS F.t...&
     WWWSSSS ..s.%..
     OOSSSSS B......
     OOHHHEE B..%...
     EEHHHEE ...T..e
     EEEEEEE .&.....
     DDDDDDD ..%..z.`,
    `WWWWSSSS F.....&.
     WWWWSSSS .s......
     OOOSSSSS B...%..%
     OOOHHHEE B.......
     EEHHHHEE ...T.%..
     EEEEEEEE ..&...e.
     DDDDDDDD ........
     DDDDDDDD ..%..z..`,
    `WWWWWSSSSS F..t...&..
     WWWWWSSSSS s....%....
     WWWWWSSSSS ...s....%.
     OOOOWSSSSS B..c......
     OOOOHHHHSS B........%
     OOOOHHHHEE ....T.%..e
     EEEEHHHHEE .C..%.....
     EEEEEEEEEE ...&...g..
     DDDDDDDDDD %.......z.
     DDDDDDDDDD ....i.....`,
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
