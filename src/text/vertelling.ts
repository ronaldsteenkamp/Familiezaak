// De lange tekst op het beginscherm van een zaak, en hoe het afliep.
// Noem hier nooit een kamer of wie waar was: dat moet de speler uitzoeken. Grappen gaan over de situatie, nooit over de persoon.
// In te vullen: {S} het slachtoffer, {n} het aantal mensen, {rest} het aantal verdachten, {bij} de familie van het huis, {tijd}.

/** Per plaats een paar manieren waarop de dag begon. */
export const DECOR: Record<string, readonly string[]> = {
  woonboot: [
    'Het zou een rustige dag op de woonboot worden. {N} mensen aan boord, een pan soep op het vuur en een loopplank die niemand goed had vastgezet. Halverwege de middag begon het te regenen en kon er niemand meer van af.',
    'De woonboot was voor één weekend geleend, inclusief een lijst met regels van de eigenaar. Regel één: niet rennen. Regel twee: laat de zwaan met rust. Tegen het avondeten waren ze allebei overtreden.',
    'Er was één wc aan boord, voor {n} mensen. Daar begon het mee. Tel daar een haperende kachel en natte sokken bij op, en je snapt hoe de stemming was.',
  ],
  huis: [
    'Er werd gegeten bij {bij}. Iedereen zou iets meenemen, en iedereen nam aardappelsalade mee. Er stonden {n} schalen op tafel en niemand had aan vlees gedacht.',
    'Het was spelletjesavond bij {bij}. Van tevoren was afgesproken dat niemand boos zou worden. Dat ging goed tot halverwege het eerste potje.',
    'Bij {bij} werd de zolder opgeruimd. Vele handen maken licht werk, stond er in het berichtje. In de praktijk zochten {n} mensen een plek om niet te hoeven tillen.',
  ],
  tuin: [
    'Het tuinfeest begon om drie uur, maar de eerste gasten stonden er om half twee. Er was genoeg taart en te weinig schaduw. Toen de wind opstak, waaiden eerst de servetten weg en daarna de goede sfeer.',
    'De buren waren gewaarschuwd, de partytent stond bijna recht en de barbecue wilde niet aan. {N} mensen gaven tegelijk advies over het aanmaakblokje.',
    'In de tuin stond alles klaar: slingers, stoelen en een schaal met blokjes kaas. Er was mooi weer voorspeld. Het werd ander weer.',
  ],
  apotheek: [
    'De apotheek was die avond dicht voor de jaarlijkse telling. {N} mensen hadden beloofd te helpen. Na drie kwartier was alleen de voorraad pepermunt geteld, twee keer, met twee verschillende uitkomsten.',
    'Door een storing in het alarm bleef de deur van de apotheek op slot. Binnen zaten {n} mensen te wachten op een monteur die er tussen vier en acht zou zijn. Om kwart over acht was er nog niemand.',
    'Het was open dag in de apotheek, met een rondleiding, een schaal dropjes en een weegschaal die bij iedereen iets anders aangaf. {N} mensen bleven hangen toen de deur al dicht was.',
  ],
  eigen: [
    'Iedereen zou alleen even langskomen voor koffie. Dat was om twee uur. Tegen etenstijd waren alle {n} er nog en had niemand boodschappen gedaan.',
    'Het was lang geleden dat iedereen er was. De koffie was sterk, de stoelen waren op en er lag een planning op tafel waar niemand zich aan hield.',
  ],
};
export const FEEST = 'Vandaag is er iets te vieren. De slingers hangen, de taart is aangesneden en er zijn {n} mensen. De eerste twee uur ging het hartstikke goed.';

export const TIJDEN = ['half negen', 'kwart voor negen', 'negen uur', 'kwart over negen', 'half tien'] as const;
export const VOORAF: readonly string[] = [
  'Rond {tijd} viel het licht uit. Het duurde een paar minuten voordat iemand de stoppenkast vond. Toen de lampen weer aangingen, was het opvallend stil.',
  'Rond {tijd} hoorde iedereen een klap. Iedereen dacht dat iemand anders wel zou gaan kijken. Dat duurde bijna een kwartier.',
  'Rond {tijd} zou er koffie zijn. Er kwam geen koffie. Pas toen iemand ging vragen waar die bleef, bleek dat er iets goed mis was.',
  'Rond {tijd} liep iedereen door elkaar heen. De een zocht een oplader, de ander een rustig plekje. Achteraf wist niemand nog precies wie waar was gebleven.',
  'Rond {tijd} werd er geteld voor het toetje. Er was één persoon te weinig. Eerst telde iemand nog een keer, want dat was makkelijker dan gaan zoeken.',
];

/** Per wapen: hoe het slachtoffer werd gevonden (met een absurde verwonding, nooit bloederig), en wat er later van het voorwerp werd. */
export const VONDST: Record<string, readonly [string, string]> = {
  stokbrood: ['{S} werd gevonden met een dikke bult op het achterhoofd. De bult was langwerpig, met drie schuine streepjes erin. Ernaast lag een bevroren stokbrood met precies dezelfde streepjes. Volgens het bonnetje was het die ochtend gekocht. Iemand had het dus met opzet in de vriezer gelegd.', 'Het stokbrood is later ontdooid en met kruidenboter opgegeten.'],
  handdoek: ['{S} werd gevonden met een vuurrode striem over beide kuiten, en nog een op de billen. In de striem was het wafelpatroon van de stof te zien. Ernaast lag een natte handdoek, strak opgedraaid zoals je dat op het zwembad leert. Er liep een spoor van druppels vandaan, maar dat hield na twee meter op.', 'De handdoek hangt inmiddels te drogen.'],
  kerststol: ['{S} had een deuk in het voorhoofd en poedersuiker tot achter de oren. In de deuk zat nog één rozijn. Ernaast lag een keiharde kerststol, zonder een kruimel schade. Op de verpakking stond een datum van twee kerstfeesten geleden.', 'De kerststol is bewaard. Hij kan nog jaren mee.'],
  krant: ['{S} werd gevonden met een platte neus en een afdruk op de wang. Met een spiegeltje kon je het weerbericht van vorige week lezen: kans op een bui. Ernaast lag de krant, opgerold en dichtgemaakt met twee elastiekjes. Het kruiswoordraadsel was half ingevuld. Niemand wilde zeggen van wie het handschrift was.', 'De krant ligt bij het oud papier. Het kruiswoordraadsel is nooit afgemaakt.'],
  pannenkoekenpan: ['{S} had een grote ronde afdruk in het gezicht, met een rand eromheen. Op het voorhoofd stond in spiegelbeeld de maat van de pan: 28 cm. Die pan lag ernaast, van gietijzer, en je hebt twee handen nodig om hem op te tillen. Hij was nog warm, maar pannenkoeken waren er niet.', 'De pan is afgewassen. Daarna wilde iedereen toch wel pannenkoeken.'],
  tuinkabouter: ['{S} werd gevonden met een puntig gaatje boven in het hoofd, precies zo groot als een kaboutermuts. Er zat een beetje rode verf omheen. De tuinkabouter lag ernaast en lachte gewoon door. Onder zijn laarzen zat verse aarde, dus hij stond kort daarvoor nog ergens anders.', 'De tuinkabouter staat weer buiten, met zijn gezicht naar de heg.'],
  sjaal: ['{S} werd gevonden met een zelfgebreide sjaal om de nek, elf keer rond en met een nette strik. In de hals stond het hele breipatroon: twee recht, twee averecht. De sjaal was zeker vier meter lang en aan één kant zaten de breinaalden er nog in. Hier had iemand maanden aan gewerkt.', 'De sjaal is afgemaakt en ligt nu bij de gevonden voorwerpen.'],
  anekdote: ['{S} zat rechtop, met open ogen en een beleefde glimlach. Er was geen schrammetje te zien. Alleen kwam er een klein straaltje rook uit het linkeroor. De oorzaak was een veel te lange anekdote: iets met een caravan, een tolpoort en de neef van een collega. Na veertig minuten luisterde er nog één persoon.', 'Hoe de anekdote afliep, weet nog steeds niemand.'],
  ukelele: ['{S} zat met het hoofd dwars door een ukelele, als een soort kraag. Op het voorhoofd stonden vier rechte strepen van de snaren. Bij elke beweging klonk er nog een vals akkoord. Eerder op de avond was er al drie keer gevraagd of het wat zachter kon.', 'De ukelele is gestemd. Het hielp niet.'],
  cadeaupapier: ['{S} werd gevonden met een ronde bult op het hoofd, en was daarna van top tot teen ingepakt. De hoekjes waren netjes omgevouwen en er zat een strik op. Ernaast lag de rol cadeaupapier, met een flinke knik in het midden. Op het kaartje stond alleen: van ons allemaal.', '{S} is voorzichtig uitgepakt. Het papier is gladgestreken en weer opgerold. Voor volgend jaar.'],
  bitterbal: ['{S} werd gevonden met een vuurrode tong en een gehemelte vol blaren. Er kwam nog stoom uit de mond, en de wenkbrauwen waren half verdwenen. Ernaast lag een bitterbal van duizend graden, met één hap eruit. Het bakje mosterd was nog dicht.', 'De bitterbal was een uur later nog steeds te heet.'],
  anker: ['{S} had een bult boven op het hoofd in de vorm van een anker, compleet met twee haakjes en een oogje. Het anker zelf lag ernaast, aan een touwtje dat er veel te dun voor was. De knoop was wel heel netjes.', 'Het anker hangt nu aan een dikker touw.'],
};

/** Bij een milde zaak, op de titel van die zaak. */
export const MILDE_VONDST: Record<string, readonly [string, string]> = {
  'De laatste oliebol': ['Er lag nog één oliebol op de schaal. {S} had die bewaard voor bij de koffie, en dat ook hardop gezegd. Toen de koffie klaar was, lag er alleen nog poedersuiker. Een wit spoor liep van de schaal af en hield bij de deur op.', 'Er zijn nieuwe oliebollen gehaald. {S} kreeg de eerste.'],
  'De verdwenen afstandsbediening': ['{S} wilde alleen even het journaal kijken. De afstandsbediening lag niet op zijn vaste plek, niet tussen de kussens en ook niet in de koelkast. Op de televisie begon intussen de derde aflevering van een kookprogramma.', 'De afstandsbediening is terug. De batterijen zijn nog zoek.'],
  'Het laatste stuk taart': ['Er was één stuk taart over. {S} had er een bordje overheen gezet en was even weggelopen. Vijf minuten later stond het bordje er nog, met een schoon vorkje ernaast. Van de taart was alleen het kartonnetje over.', 'Volgend jaar komt er een tweede taart.'],
  'Het geheime wifi-wachtwoord': ['{S} had al sinds het ontbijt geen internet. Op het modem zat een verse sticker met een nieuw wachtwoord, maar het laatste stuk was eraf gescheurd. Iedereen zei van niets te weten. Niemand vroeg wat er aan de hand was.', 'Het nieuwe wachtwoord hangt nu op de koelkast, helemaal.'],
  'Het ontbrekende puzzelstukje': ['{S} werkte al drie weken aan een puzzel van duizend stukjes. Die middag waren het er 999. Het gat zat midden in de lucht. Onder de tafel lag niets, en in de doos ook niet.', 'Het stukje paste. Een dag later zat de puzzel weer in de doos.'],
};

export const SLOT: readonly string[] = [
  'Er blijven {rest} verdachten over, en ze zeggen allemaal dat ze niets hebben gezien. Eén ding staat vast: precies één van hen was alleen met {S} in een kamer. Zoek uit waar iedereen was, dan weet je wie.',
  '{Rest} mensen moeten nu uitleggen waar ze waren. Wat ze vertellen klopt, ook bij de dader. Maar één van hen vergeet erbij te zeggen dat er verder alleen {S} in de kamer was.',
  'De deuren zijn dicht en er mag niemand naar huis. {Rest} verdachten zitten naar elkaar te kijken. Eén van hen was als enige bij {S} in de kamer. Zet iedereen op de goede plek en je hebt de dader.',
];
