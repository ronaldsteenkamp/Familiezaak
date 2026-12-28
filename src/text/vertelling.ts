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
  kasteel: [
    'Het kasteel was voor één nacht gehuurd. In de folder stond: inclusief ontbijt en een vriendelijk spook. Het ontbijt bleek niet waar te zijn. {N} mensen zaten in dikke truien aan een tafel van twaalf meter en gaven het zout door.',
    'Er was een riddermaaltijd beloofd, met kippenpoten en zonder bestek. {N} mensen hadden zich verkleed. Bij het toetje ging het gesprek over wie er eigenlijk op de grote stoel mocht zitten, en daarna werd het rumoerig.',
    'De rondleiding door het kasteel duurde langer dan gepland. De gids ging naar huis en deed uit gewoonte de poort op slot. Pas bij het derde wandtapijt merkte iemand dat {n} mensen vastzaten.',
  ],
  camping: [
    'Het zou een weekendje kamperen worden, terug naar de natuur. De natuur kwam vooral van boven, met bakken tegelijk. {N} mensen zaten met natte sokken onder één zeil en deelden de laatste droge handdoek.',
    'Op de camping was om tien uur stilte, stond er op het bord. Om half negen was er al ruzie over een haring, een scheerlijn en wie er op wiens plek stond. {N} mensen wisten precies hoe het wel moest.',
    'De barbecue was thuisgebleven, net als de lucifers en de luchtpomp. Wat er wel was: drie dozen afwasmiddel. {N} mensen aten koude knakworsten en zeiden tegen elkaar dat dit pas echt vakantie was.',
  ],
  museum: [
    'Het was museumnacht. {N} mensen liepen met een plastic bekertje wijn langs de kunst en knikten af en toe. Niemand begreep het grootste doek, maar iedereen had er iets over te zeggen.',
    'De audiotour was in het Nederlands op, dus {n} mensen luisterden naar een Fin die iets uitlegde over een vaas. Om vijf uur ging het licht uit en de deur op slot. Alleen was er toen nog niemand weg.',
    'Er hing een nieuw bordje: niet aankomen. Binnen tien minuten was er overal aan gezeten. De suppoost had even pauze genomen en liet {n} mensen achter met een heel oude pot en een slecht idee.',
  ],
  trein: [
    'De nachttrein zou om zeven uur vertrekken en deed dat om tien over acht. Daarna stond hij stil tussen de sloten, vanwege een koe. {N} mensen hadden één stekkerdoos en geen bereik.',
    'Alle plaatsen waren gereserveerd, maar iedereen bleek stoel 24 te hebben. De conducteur beloofde het uit te zoeken en is daarna niet meer gezien. {N} mensen hielden hun jas dan maar aan.',
    'Volgens de omroeper was er een vertraging van enkele minuten. Dat zei hij om het kwartier. {N} mensen speelden kaart, deelden een zak drop en hielden elkaars tassen in de gaten.',
  ],
  ruimtestation: [
    'Het ruimtestation was tweehonderd dagen onderweg. {N} mensen kenden inmiddels elkaars verhalen, elkaars sokken en elkaars manier van kauwen. Op het menu stond voor de zestigste keer stamppot uit een tube.',
    'De verbinding met de aarde viel weg tijdens de weekvergadering. Daar was eerst niemand rouwig om. Toen begon ook de zwaartekracht te haperen en zweefden er {n} mensen en een kop koffie door de lucht.',
    'Eén keer per maand kwam er een pakketje van de aarde. Dit keer zat er een taart in, voor vier personen. Ze waren met z’n {n}en. De commandant had een schema gemaakt, maar daar hield niemand zich aan.',
  ],
  skihut: [
    'Het sneeuwde al sinds de lunch en de laatste lift was weg. {N} mensen zaten met rode wangen rond één pan kaasfondue. Wie zijn stokbrood liet vallen, moest een liedje zingen. Er vielen erg veel stokbroden.',
    'De skihut lag volgens de kaart op tien minuten lopen. Dat was in de zomer. Na drie uur kwamen er {n} mensen binnen met ijs in de wenkbrauwen, en er was nog warme chocolademelk voor eentje.',
    'Buiten was het min veertien, binnen rook het naar natte wanten en gesmolten kaas. {N} mensen vertelden om de beurt hoe hard ze naar beneden waren gegaan. Bij elke ronde ging het harder.',
  ],
  circus: [
    'Een uur voor de voorstelling bleek dat er maar negen kaartjes waren verkocht. {N} mensen in glitterpakken aten de popcorn dan maar zelf op. De directeur zei dat het publiek nog wel zou komen.',
    'Het circus was in de stad en iedereen mocht een middag meedoen. {N} mensen leerden jongleren met borden. Aan het eind van de middag waren er geen borden meer en nog veel overgebleven energie.',
    'Bij de generale repetitie ging er van alles mis. De ladder was te kort, de muziek te snel en de grote trommel was zoek. {N} mensen gaven elkaar de schuld, en dat ging een stuk soepeler dan het optreden.',
  ],
  boerderij: [
    'Het was open dag op de boerderij. {N} mensen hadden laarzen geleend, allemaal in de verkeerde maat. Er was verse karnemelk voor iedereen. Daar was opvallend veel van over.',
    'Logeren op de boerderij, dat leek iedereen heerlijk rustig. Om vijf uur ging de haan. Om half zes ging de trekker. Tegen de avond hadden {n} mensen samen ongeveer elf uur geslapen.',
    'De boer moest een dagje weg en had gevraagd of iemand op de dieren kon passen. {N} mensen zeiden ja. Er lag een briefje van vier kantjes, en dat was als eerste opgegeten door de geit.',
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
  paraplu: ['{S} werd gevonden met een rond kuiltje midden op het voorhoofd, precies zo groot als de punt van een paraplu. De haren stonden recht overeind, alsof iemand hem heel snel had uitgeklapt. De paraplu lag ernaast, met drie gebroken baleinen. Het had de hele dag niet geregend.', 'De paraplu staat in een hoek. Weggooien vindt iedereen zonde, repareren doet niemand.'],
  badeend: ['{S} werd gevonden met twee ronde afdrukken op het voorhoofd en een snavel in de wang. Steeds als iemand op de buik drukte, klonk er zacht gepiep. Ernaast lag een rubberen badeend, met een zonnebril op en zonder een spoor van spijt. Hij was van binnen gevuld met zand.', 'De badeend is leeggemaakt en drijft weer.'],
  rookworst: ['{S} had een glimmende, kromme streep over beide wangen en rook van top tot teen naar rook. Op de kin zat een klodder mosterd die er niet vanzelf was gekomen. De rookworst lag ernaast, een meter lang en nog in het vel. Er was een halve slag in gekomen, dus er was flink mee gezwaaid.', 'De rookworst is in plakjes gesneden. Er was genoeg voor iedereen.'],
  fietspomp: ['{S} werd gevonden met bolle wangen, een ronde buik en oren die wijd uitstonden. Alles bij elkaar was het ongeveer twee keer zo groot als normaal. De fietspomp lag ernaast, met het slangetje nog warm. Na een kwartier ontsnapte er met een lang piepend geluid wat lucht.', '{S} is langzaam leeggelopen en past weer in de eigen schoenen.'],
  komkommer: ['{S} lag op de rug, met een plakje komkommer op elk oog. Dat zag er heel ontspannen uit, op de lange groene deuk in het voorhoofd na. De rest van de komkommer lag ernaast en paste precies in de deuk. Hij was zo zwaar als een flinke baksteen. Er zat nog een lintje om, van een wedstrijd.', 'De komkommer heeft de tweede prijs gekregen. Er waren twee deelnemers.'],
  deegroller: ['{S} werd gevonden als een pannenkoek zo plat, en ongeveer een halve meter langer dan die ochtend. Overal zat bloem, behalve onder de deegroller die ernaast lag. Aan de randen was netjes een kartelrandje gemaakt. Iemand had hier echt de tijd voor genomen.', '{S} is opgerold, een nacht weggelegd en weer gewoon rechtop gaan staan.'],
  wcrol: ["{S} zat rechtop, ingepakt als een mummie. Alleen de neus stak er nog uit en die was helemaal platgedrukt. De wc-rol lag ernaast, zo goed als leeg. Er zat nog één velletje aan en iemand had daar heel klein 'sorry' op geschreven. De rest van het pak was ook verdwenen.", 'De wc-rollen zijn aangevuld. Iemand telt ze nu.'],
  pantoffel: ['{S} werd gevonden met de complete afdruk van een pantoffel op de wang, maat 43. Je kon het ruitje van de stof zien, en ook het labeltje: wassen op dertig graden. De pantoffel lag er drassig naast. De andere van het paar stond keurig recht, alsof er niets gebeurd was.', 'Het paar staat weer bij elkaar op de verwarming. Het ruikt er niet beter op.'],
  vliegenmepper: ['{S} had een net ruitjespatroon over het hele gezicht, als een wafel. Midden op het voorhoofd zat, levend en wel, een vlieg. Die keek tevreden rond. De vliegenmepper lag ernaast en was dubbelgevouwen. Er was dus minstens één keer raak geslagen, alleen niet op de vlieg.', 'De vlieg is via het raam vertrokken.'],
  sierkussen: ['{S} werd gevonden met een vierkante deuk in het hoofd, met op elke hoek een afdruk van een kwastje. Op de wang stond in spiegelbeeld geborduurd: oost west thuis best. Het sierkussen lag ernaast. Niemand had er ooit op mogen zitten, en nu begreep iedereen waarom.', 'Het kussen ligt weer schuin op zijn plek. Je mag er nog steeds niet op zitten.'],
  spelregels: ['{S} zat voorover, met een papiersnee op elke vinger en bladzijde 47 op het voorhoofd geplakt. Daar stond de uitzondering op de uitzondering. Het spelregelboekje lag ernaast, opengeslagen bij de inhoudsopgave. Volgens de klok had het voorlezen twee uur geduurd en was er nog niemand aan de beurt geweest.', 'Het spel is teruggegaan in de doos. Ze doen voortaan iets met een dobbelsteen.'],
  beschuit: ['{S} had dertien ronde bulten op een rij, van het voorhoofd tot in de nek. Overal lagen kruimels, ook in de oren. Bij elke stap die iemand zette, kraakte het. De rol beschuit lag ernaast. Er was er nog één heel, en die zat natuurlijk klem.', 'De kruimels zijn opgeveegd. Volgende week vinden ze er vast nog een paar.'],
  telefoonboek: ['{S} was gevonden met het hoofd tot aan de neus tussen de schouders. Boven op het haar lag het stof van dertig jaar. Het telefoonboek lag ernaast, open bij de letter S. Eén nummer was met pen onderstreept, maar dat was al lang niet meer in gebruik.', 'Het telefoonboek ligt weer onder de korte tafelpoot. Daar was het eigenlijk ook voor.'],
  haring: ['{S} had op beide wangen een zilveren afdruk met schubben, links en rechts even groot. Tussen de tanden zat een stukje ui. De haring lag ernaast en keek een beetje verbaasd. Aan de staart zaten vingerafdrukken, maar die waren te glibberig om er iets aan te hebben.', 'De haring is alsnog opgegeten, bij de staart en met uitjes.'],
  selfiestick: ['{S} werd gevonden met een neus die een hele slag naar links stond. In het voorhoofd zat een deukje in de vorm van een klemmetje. De selfiestick lag ernaast, anderhalve meter lang uitgeschoven. Op de laatste foto stond alleen een duim. Niemand wilde zeggen van wie die was.', 'De groepsfoto is overgemaakt. Iedereen staat erop, behalve de duim.'],
  hagelslag: ['{S} was van top tot teen bedekt met hagelslag, als een beschuitje. Onder het laagje zat een vierkante bult met twee scherpe hoekjes. Het familiepak lag ernaast, met het schenktuitje aan de verkeerde kant opengescheurd. Dat vonden sommigen nog het ergst.', 'De hagelslag is met een stofzuiger verwijderd. Puur, voor wie het wil weten.'],
  tandenborstel: ['{S} zat te trillen, maar dan heel gelijkmatig. De tanden waren spierwit en de wenkbrauwen glansden, netjes naar één kant gepoetst. Op het voorhoofd zat een rond, roze plekje. De elektrische tandenborstel lag ernaast en stond nog aan. Na precies twee minuten sloeg hij vanzelf af.', 'De tandenborstel ligt in de oplader. {S} trilt alleen nog bij harde muziek.'],
  microfoon: ['{S} werd gevonden met een ronde afdruk vol kleine gaatjes op de kin, en met beide vingers in de oren. De karaokemicrofoon lag ernaast en deed het nog prima. Op het scherm stond het refrein van een liedje dat al vier keer was gezongen. Het vijfde verzoek stond klaar.', 'De microfoon is weg. Niemand zoekt hem.'],
  klomp: ['{S} had een bult ter grootte van een ei, met daarop heel duidelijk een tulpje en een molen. De verf was nog een beetje nat. De klomp lag ernaast, een linker. De rechter zat bij iemand aan de voet, maar bij navraag bleek dat iedereen net schoenen had aangetrokken.', 'De klomp hangt nu met een plantje erin aan de muur.'],
  kaas: ['{S} werd gevonden met een halfronde deuk in het hoofd en een gele korst op het haar. De halve Goudse kaas lag ernaast: extra belegen, zes kilo zwaar. Er was met de kaasschaaf een keurig plakje van af gehaald. Dat plakje lag op een cracker, en die was al half op.', 'De kaas is op. Dat duurde korter dan het onderzoek.'],
  wekker: ['{S} had twee bulten boven op het hoofd, precies even groot, en een wijzerplaat op het voorhoofd. Bij elk uur ging er een schokje door het lijf. De wekker lag ernaast en liep zeven minuten voor. De sluimerknop zat er helemaal ingedrukt in, dus er was al eerder op geslagen.', 'De wekker loopt weer gelijk. {S} is sindsdien nergens meer te laat.'],
  waterpistool: ['{S} werd kletsnat gevonden, met het haar strak naar achteren en een verbaasd gezicht. Op de buik zat een rond, roze plekje. De ene sok lag drie meter verderop. Het waterpistool lag ernaast en had een tank van vijf liter. Op de verpakking stond: vanaf zes jaar.', '{S} is uitgewrongen en in de zon gezet. Het waterpistool is afgepakt.'],
  bouwsteentje: ['{S} zat op de grond met de rechtervoet in beide handen. Onder die voet stonden acht kleine rondjes, in twee keurige rijen. Er was een gil gehoord tot drie huizen verder. Ernaast lag één bouwsteentje, rood, met de noppen omhoog. Het was daar met een liniaal precies midden op de looproute gelegd.', 'Het steentje zat in een ruimteschip. Dat is nu af.'],
  ventilator: ['{S} werd gevonden met het haar recht naar achteren en de lippen in een grote bocht. In de neus zat een servetje, in het linkeroor een kassabon. De tafelventilator stond ernaast op stand drie en draaide rustig heen en weer. Wie iets wilde zeggen, klonk als een robot.', 'De ventilator staat uit. Iedereen heeft het nu weer te warm.'],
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
