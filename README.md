# De Familiezaak

Moordmysteries om zelf op te lossen, met je eigen familie als verdachten. Zoek uit waar iedereen stond en wie de dader is. Je speelt in de browser, op telefoon of computer.

**[Speel De Familiezaak](https://familiezaak.ladescan-worker.workers.dev/)**

Zonder familiecode speel je met een verzonnen familie. Wie een uitnodiging heeft, ziet de eigen familie.

<p>
  <img src="schetsen/schermfotos/album.png" width="19%" alt="Het album met de zaak van vandaag en de knop voor een nieuwe zaak">
  <img src="schetsen/schermfotos/begin.png" width="19%" alt="Het begin van een zaak: het verhaal, het slachtoffer en de verdachten">
  <img src="schetsen/schermfotos/spelen.png" width="19%" alt="Een zaak op de woonboot, met het bord, een aanwijzing en de verdachten">
  <img src="schetsen/schermfotos/onthulling.png" width="19%" alt="De onthulling: de dader op een foto met het stempel Zaak gesloten">
  <img src="schetsen/schermfotos/huis.png" width="19%" alt="Het tekenscherm voor een eigen huis">
</p>

De mensen op deze schermfoto's zijn verzonnen.

## Zo werkt het

- In elke rij en elke kolom staat precies één persoon.
- Bij elke verdachte horen aanwijzingen, zoals "Was direct naast een plant". Ze zijn allemaal waar.
- De dader was als enige alleen met het slachtoffer in een kamer.
- Elke zaak heeft één oplossing en is zonder gokken op te lossen. Kom je er niet uit, dan legt een hint de volgende stap uit.

## Wat erin zit

- Zaken in drie niveaus: Normaal (7×7), Moeilijk (8×8) en Duivels (10×10), op dertien plekken: van een woonboot en een apotheek tot een kasteel, een nachttrein en een ruimtestation
- Elke dag een nieuwe zaak die voor iedereen hetzelfde is, met een scorebord
- Zet je iemand neer, dan komen er meteen kruisjes in de rest van de rij en kolom
- Elke zaak begint met een verhaal en de verdachten op een rij
- Eén knop voor een nieuwe zaak: je kiest alleen hoe moeilijk, de plaats en het verhaal zijn een verrassing
- Verzonnen personages met een eigen achtergrondverhaal: tik op hun foto
- Moordzaken en milde zaken, bijvoorbeeld over de laatste oliebol
- Eigen familie en vrienden met een getekend gezicht, met tientallen kapsels, hoeden en kostuums, huisdieren en eigen spullen
- Elke zaak is anders ingericht: een deel van de meubels wisselt
- Feestzaken op verjaardagen, met een persoonlijke boodschap
- Je eigen huis natekenen en daarin spelen
- Te installeren als app; daarna werkt spelen ook zonder internet en blijft het scherm aan

## Privacy

Echte namen, gezichten en verjaardagen staan niet in deze repo. Ze zitten in een versleuteld familiepakket dat alleen met de familiecode opengaat. De app gebruikt geen foto's, advertenties of analytics. Het scorebord bewaart nummers, geen namen.

## Zelf draaien

Nodig: Node 24.

```
npm install
npm run dev
```

| Opdracht | Doel |
|---|---|
| `npm test` | test de regels en de puzzelmaker |
| `npm run e2e` | speelt hele zaken na in de browser |
| `npm run build` | controleert de types en bouwt de app |
| `npm run privacy` | zoekt naar echte namen en foto's |
| `node scripts/schermfotos.mjs` | maakt de schermfoto's hierboven en in het installatievenster opnieuw (na een build) |

Gemaakt met TypeScript, React en Vite. De site en het scorebord draaien op Cloudflare Workers met D1. Afspraken voor de bouw staan in [CLAUDE.md](CLAUDE.md).

Gemaakt door [ronaldsteenkamp](https://github.com/ronaldsteenkamp), met hulp van Claude.
