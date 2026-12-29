# De Familiezaak

Privé-PWA met moordmysterie-logicapuzzels voor twee families. Taal van app, code en commits: Nederlands.
Het volledige plan staat in `prive/plan.md` (alleen lokaal). Lees het bij het begin van elke fase.

## Werkwijze
- Werk per fase. Stop na elke fase, laat zien wat werkt, zeg wat de eigenaar zelf moet proberen en wacht op akkoord.
- Niets pushen, publiceren of deployen zonder akkoord.
- Gekozen stijl: oud fotoalbum. Zwartbruin karton, papier met korrel, foto's met plakhoekjes die net niet recht hangen, baksteenrood als enige accent.
  Handschrift (Delicious Handrawn) voor titels, namen en de bekentenis; Alegreya Sans voor de rest. Geen gekleurde randbalken, harde knopschaduwen of afgeronde kaarten.
- Werk aan het einde van elke sessie waarin iets is veranderd `STATUS.md` bij: status, laatst_gewerkt, laatste resultaat, één concrete volgende stap en waarop gewacht wordt. Behoud het bestaande formaat. Zet er nooit wachtwoorden, tokens, patiëntgegevens of andere vertrouwelijke informatie in.
- `bord.webp` in de hoofdmap is het plaatje van dit project op het projectenbord. Is het uiterlijk van de app zichtbaar veranderd, maak het dan opnieuw en neem het mee in dezelfde commit. Bestaat het nog niet, maak het dan bij de eerstvolgende zichtbare wijziging. Verandert er niets aan het uiterlijk, laat het dan staan.
  - Houd de kwaliteit van het huidige plaatje aan: **de getekende plattegrond van de woonboot, 1000 × 1000 px**, zonder personen, kruisjes, kamernamen of knoppen. Het beeld vult op het bord het hele vlak. Een scherpe opname van de echte tekening op dubbele resolutie, daarna verkleind. Webp, onder 100 kB, zonder browserbalk, kader, foutmelding, laadscherm of cookiemelding.
  - Nooit namen van echte mensen, persoonlijke berichten, patiëntgegevens, wachtwoorden of tokens.
  - `bord.svg` is de bewegende versie voor als je het vlak op het projectenbord aanwijst: dezelfde woonboot, met een dobberende flamingo, een zwemmende gans, stromend water, een draaiend stuurwiel, een hangmat waarvan alleen het doek schommelt (de palen staan stil) en damp boven het fornuis. Onder 100 kB, zonder scripts, en het begin is gelijk aan `bord.webp`. Houd de hangmat tussen 15% en 88% van de breedte: op een smal vlak vallen de zijkanten weg. Verandert de tekening, pas dan beide aan.
  - Bekijk het nieuwe plaatje naast het oude voordat je het vastlegt. Is het niet minstens zo goed, of twijfel je over de inhoud, laat dan het oude staan en meld dat.

## Privacy
- **Nooit** echte namen, foto's, grapjes of feiten over familieleden in code, tests, commits of documenten. Ook geen voornamen.
- Echte gegevens staan alleen in `prive/` (genegeerd door git) of in het versleutelde familiepakket.
- In de code heten de families kant `A` en kant `B`. De getoonde kantnamen en de namen van beide huizen komen uit het familiepakket.
- Gebruik de verzonnen demofamilie: Kwast (A) en Pannekoek (B).
- `npm run privacy` moet slagen vóór elke commit. De te zoeken namen staan in `prive/namen.txt`; vul die aan bij elk nieuw familielid.
- Geen analytics, externe fonts of andere diensten van derden. `noindex` blijft staan.
- Gebruik de merknaam van de bekende puzzelboeken nergens in titel, icoon of webadres, en neem er niets uit over.

## Spelregels
1. N×N vakjes, verdeeld in kamers. Precies N personen: N−1 verdachten en 1 slachtoffer.
2. In elke rij en kolom staat precies één persoon.
3. Alle aanwijzingen zijn waar, ook die van de dader. Het slachtoffer "was alleen met de dader".
4. De dader is de enige andere persoon in de kamer van het slachtoffer.
5. "Naast" = links, rechts, boven of onder, in dezelfde kamer. Niet schuin, niet door een muur.
   Twee personen staan dus nooit naast elkaar; gebruik daarvoor "schuin naast" (zelfde kamer).
6. Voorwerpen zijn wel of niet begaanbaar. Begaanbaar betekent niet dat er iemand staat.
7. Ramen en deuren zitten in de muur en zijn geen vakje.
8. Het noorden is boven. "Noordelijker dan Y" = een rij dichter bij de bovenkant. "Ten noordwesten van Y" = hoger én verder naar links, afstand maakt niet uit. "De noordelijkste drie rijen" = de helft zonder de middelste rij. "In een hoek" = muren aan twee aangrenzende zijden.
9. "Iemand van kant B was in die kamer": de verdachte zelf telt niet mee.
10. Precies één oplossing, te vinden zonder gokken.

## Techniek
- TypeScript strict, React, Vite, Vitest, Playwright. Bord en avatars in SVG.
- `src/engine/` is pure TypeScript: geen React, geen DOM, geen `Math.random()`, geen `Date`. Alleen de eigen seeded RNG.
- Aanwijzingen zijn data (soort + parameters). Solver en tekst gebruiken dezelfde bron.
- `src/spel/` is de speltoestand (puur), `src/ui/` de schermen, `src/opslag/` IndexedDB, `src/worker/` de generator op de achtergrond.
- `overzicht/` toont alle tekeningen en komt niet in de build. `schetsen/beelden/` zijn de ontwerpen uit fase 0.
- Automatische kruisjes staan altijd aan, vullen de hele rij en kolom (ook meubels), worden steeds berekend uit wie er staat en nooit opgeslagen.
- Op het beginscherm kiest de speler alleen het niveau; `loot` in `src/ui/KiesZaak.tsx` kiest plaats en soort zaak. Zelf kiezen kan bij "Stel zelf een zaak samen".
- Borden om te kiezen: 7 Normaal, 8 Moeilijk en 10 Duivels (`MATEN` in `src/scenes/niveaus.ts`). 5 en 6 bestaan alleen nog om oude zaken te kunnen openen; de uitleg blijft 4 bij 4. De dagelijkse zaak is vanaf 2026-12-29 altijd 7 bij 7 (`maatOp`).
- Maak binnen een component geen nieuwe componenten: de klok ververst het speelscherm elke seconde.

## Commando's
| Commando | Doel |
|---|---|
| `npm run dev` | app; alle tekeningen op `/overzicht/` |
| `npm run build` | typecheck en build |
| `npm test` | Vitest |
| `npm run bewijs -- 7 200` | maakt en controleert 200 zaken van 7×7 |
| `npm run reserve` | maakt de reservezaken opnieuw (na wijziging van kaarten of generator) |
| `npm run voorbeelden` | schrijft voorbeeldzaken naar `voorbeelden/` |
| `npm run privacy` | zoekt foto's en echte namen in repo en `dist/` |
| `npm run e2e` | speelt hele zaken na in de browser op 360×740 en 390×844 |
| `npm run publiceer -- --proef` | zet het nieuwste familiepakket klaar, bouwt en controleert; zonder `--proef` gaat het naar de site (alleen na akkoord) |
| `npm run iconen` | tekent de iconen opnieuw |
| `npm run telefoon` | bouwt de app en zet hem op het thuisnetwerk, poort 4180 |

Ontbreekt de browser van Playwright, zet dan `PW_CHROMIUM_PAD` op een al aanwezige Chromium.

## Afspraken uit de bouw
- Gekozen speelscherm: schets 1 (fotoalbum) met het gereedschap direct onder het bord en een knop "Alle" voor alle aanwijzingen.
- De foto's op het speelscherm wisselen nooit van grootte: alle teksten van de strook liggen op elkaar (`.vel`) en de langste bepaalt de hoogte.
- Elke zaak begint met een verhaal (`src/ui/Begin.tsx`, teksten in `src/text/vertelling.ts`). De klok loopt pas op het bord. Het verhaal noemt nooit een kamer of waar iemand was, en maakt alleen grappen over de situatie. Per wapen hoort er een absurde verwonding bij, nooit bloederig. Nieuw wapen of nieuwe plaats: schrijf er ook een verhaal bij.
- Alleen de verzonnen demofamilie en gastrollen hebben een achtergrondverhaal (`src/text/personages.ts`). `personageVan` geeft niets terug zodra id of naam afwijkt, zodat een echt persoon er nooit een krijgt.
- Tekst is niet te selecteren en niets licht op bij aanraken, behalve in invoervelden en de familiecode. Het scherm blijft aan zolang de app open is (`src/wakker.ts`).
- Zinnen zeggen "was direct naast", niet "stond naast": iemand kan daar ook zitten of liggen.
- Verandert de uitkomst van de generator, hoog dan `GENERATOR_VERSIE` op en maak de reservezaken en snapshots opnieuw.
- `voorbeelden/aanwijzingen.md` is een snapshot van alle zinnen; de test faalt als een zin verandert.
- Gezichten: penseelstijl uit `src/ui/tekening/penseel.ts` (dun in het licht, dik in de schaduw), opgebouwd uit de onderdelen in `src/family/uiterlijk.ts`. Hoeden, kleding, kapsels en versiering staan in eigen bestanden in `src/ui/tekening/`; kostuums in `KOSTUUMS` (`src/family/keuzes.ts`). Bestaande onderdelen niet veranderen, want echte gezichten gebruiken ze. Gebruik `klein` bij ongeveer 30 pixels en minder.
- De eigen familie staat in localStorage (`familiezaak.familie`) en gaat via `src/family/bestand.ts` in en uit een bestand; die controle laat alleen bekende velden door.
- Elke zaak bewaart een `bezetting`: wie er meededen en hoe ze eruitzagen. Zo blijven aanwijzingen over bril, baard, hoed of familie kloppen als iemand later verandert of verdwijnt.
- Per zaak wisselt een deel van de voorwerpen (`WISSEL` in `voorwerpen.ts`, gekozen in `aankleding.ts`). Begaanbaar wisselt alleen met begaanbaar. In een zelfgetekend huis wisselt niets. Tekeningen van nieuwe voorwerpen en dieren staan in `src/ui/tekening/spullen.tsx`.
- Nieuwe locatie: kamers en kaarten (7, 8 en 10) in `kaarten.ts`, vloeren in `Vloeren.tsx`, verhalen in `DECOR`, daarna `GENERATOR_VERSIE` ophogen en `npm run reserve`. De verhalen mogen geen kamernaam noemen.
- Alleen een hint licht iets op het bord op, nooit het kiezen van een persoon. Een hint is één kaartje met de redenering en noemt nooit een vakje. Het slachtoffer komt altijd als laatste hint. Een hint noemt niet welke rijen en kolommen al afvallen. Aanwijzingen van iemand die op het bord staat, zijn vanzelf doorgestreept, maar gaat een aanwijzing ook over een ander, dan pas als die ander er ook staat (`isUitgewerkt`). Dit zijn wensen van de gebruiker.
- Spelen met de standaardpersonages (`familiezaak.standaard`) laat de eigen familie of het pakket onaangeroerd; elke wijziging aan de eigen familie zet het weer uit.
- Huisdieren en eigen voorwerpen lopen via `src/scenes/aankleding.ts`: een dier neemt de plek van één niet-begaanbaar voorwerp in, een eigen voorwerp krijgt alleen een andere naam. Haal namen in de schermen altijd op met `benoem(kaart, soort)`.
- Gebruik `kaartVan(spel)` voor de kaart van een zaak, niet rechtstreeks `zoekKaart`.
- **Zodra de app echt live gaat** (de eigenaar zegt wanneer; nu is het nog een proeftijd): zet `PROEFTIJD` in `src/ui/Album.tsx` op `false`, zodat gesloten zaken niet meer te verwijderen zijn, en pas de browsertest aan.
- Vrienden staan bij `leden` met `kant: null` en `vriend: true`. Ze mogen dader of slachtoffer zijn; gastrollen (`gasten`) nooit.
- De duiker is een gastrol voor water (`water: true` in `kaarten.ts`, of de vloer `water` in een eigen huis). Kan een rij of kolom alleen in het water, dan neemt `metDuiker` (`rolverdeling.ts`) hem mee in plaats van een ander zonder rol, nooit van iemand die zelf gekozen is. De generator zet hem in het water. Oude families krijgen hem erbij in `leesFamilie`.
- Wie de speler in het water neerzet, krijgt daar zwemkleding aan (`src/family/zwemkleding.ts`), en bij de onthulling de dader die echt in het water stond. Nooit eerder tonen: dat verklapt de oplossing. Bril, baard en hoed blijven.
- Familiepakket: `src/family/pakket.ts` (AES-GCM, PBKDF2, code van 20 tekens). `public/pakket.json` is versleuteld, staat in `.gitignore` en gaat alleen via `npm run publiceer` naar de site. Zo komt er nooit een pakket in de git-geschiedenis.
- Het pakketbestand bevat de nieuwste familie en zo nodig de vorige. `vanaf` bepaalt welke voor de dagelijkse zaak telt; een nieuw pakket gaat altijd de volgende dag in.
- Dagelijkse zaak en feestzaken: `src/spel/dag.ts`. Verandert de uitkomst daarvan (verdeling, locatie, aankleding), hoog dan ook `GENERATOR_VERSIE` op.
- Een eigen familie op het toestel gaat voor bij losse zaken en feestzaken; de dagelijkse zaak komt altijd uit het pakket als dat er is.
- Echte mensen hebben een id dat met `p-` begint. Wie niet meer in de familie zit, wordt in oude zaken "Iemand" (`wisWeg`).
- Nieuw pakket en nieuwe appversie worden alleen in het album opgehaald, nooit tijdens een zaak.
- `public/_headers` bevat noindex en de CSP; `vite preview` en de browsertests gebruiken dezelfde koppen.
- Crypto en offline spelen werken alleen via https of localhost, dus niet met `npm run telefoon`.
- Scorebord: `server/index.ts` (Cloudflare Worker, alleen `/api/`) met D1; schema in `server/migrations/`. De database kent alleen nummers uit het pakket, nooit namen. `tests/server.ts` draait dezelfde servercode met SQLite, ook in de browsertests.
- Punten staan in `src/spel/punten.ts` en gelden voor app en server; de server rekent ze zelf uit. Standen, familiestrijd, reeksen en titels: `src/spel/stand.ts` (puur).
- Scores wachten in localStorage (`familiezaak.scorebord`) tot de server ze bevestigt. Dubbel versturen mag: één score per persoon per dag, de eerste telt.
- Toegang: sleutel uit de familiecode met een eigen salt. Beheer: aparte code in `prive/pakket/beheer.txt`. De server krijgt van beide alleen een hash, via `npm run publiceer`.
- Eigen huizen: `src/scenes/eigen.ts` (tekenen, regels, omzetten naar een `Kaart`), `src/scenes/keuring.ts` (24 proefzaken en advies), schermen `Huizen.tsx` en `Huis.tsx`. Bij Spullen zet tikken iets neer (bij loslaten) en haalt vasthouden het weg. Ze staan in localStorage (`familiezaak.huizen`) en reizen mee in `familie.locaties`.
- Alleen gekeurde huizen zijn te kiezen; elke wijziging laat de keuring vervallen. Ze doen niet mee in de dagelijkse zaak. Een zaak in een eigen huis bewaart zijn eigen plattegrond (`spel.kaart`).
- Meubels: lijnen van 3,2 met een inktlaag eronder (`.diep`), zodat ze net als de gezichten dun-dik zijn. Kleuren gedempt. `node scripts/karton.mjs` tekent de papierkorrel.
- Standaardteksten zijn kort en alledaags. Geen woordgrappen over het spel zelf en geen drieslagen.
- Haal een kaart op met `kaartVoor(familie, locatie, n)`. Een eigen huis heeft geen reservezaken; `zaakOfReserve` probeert dan vaste andere seeds.
- Echte plattegronden zijn privé: nooit in code of tests. Bestanden voor het pakket komen in `prive/huizen/`.
