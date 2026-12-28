import { DEMOFAMILIE } from '../family/demo.ts';
import type { Familielid } from '../family/model.ts';

// Achtergrond van de verzonnen demofamilie en de gastrollen. Over echte mensen staat hier nooit iets.
export type Personage = { rol: string; verhaal: readonly string[] };
export const PERSONAGES: Record<string, Personage> = {
  barend: { rol: 'Kapitein zonder schip', verhaal: [
    'Barend voer 31 jaar op dezelfde veerpont. De overtocht duurde vier minuten. Over die vier minuten kan hij uren vertellen, en in elk verhaal waait het harder.',
    'Toen er een brug kwam, kreeg hij de kapiteinspet mee naar huis. Die gaat alleen af onder de douche. In 1987 leende hij een ladder van de familie Pannekoek. Volgens Barend is die allang terug. Volgens de Pannekoeken ligt hij nog steeds in zijn schuur.',
  ] },
  balthasar: { rol: 'Verhuizer met een zwak voor porselein', verhaal: [
    'Balthasar tilt een wasmachine in zijn eentje de trap op en vraagt daarna of er thee is. Bij voorkeur in een kopje met een schoteltje. Thuis heeft hij er 112, allemaal gekregen van klanten die iets kwijt wilden.',
    'Eén keer liet hij iets vallen: de piano van Hendrika, van twee hoog. Er was niemand gewond. Hendrika zegt dat ze eroverheen is, maar neuriet wel de begrafenismars als hij binnenkomt.',
  ] },
  cokkie: { rol: 'Kapster die alles hoort', verhaal: [
    'Cokkie knipt al twintig jaar het halve dorp. Mensen vertellen haar alles zodra hun hoofd in de wasbak ligt. Zij belooft dan dat ze het niet doorvertelt, en dat klopt meestal tot een uur of vier.',
    'Haar eigen krullen zijn echt, zegt ze. Haar bril is op sterkte van iemand anders, maar hij stond zo leuk. Ze heeft Gijsbert één keer geknipt zonder die bril. Hij draagt sindsdien liever een scheiding die alles bedekt.',
  ] },
  siep: { rol: 'Uitvinder van dingen die er al zijn', verhaal: [
    'Siep vond vorig jaar een handige doos op wieltjes uit, met een handvat. Pas bij het patentbureau hoorde hij dat het een rolkoffer was. Dat hield hem niet tegen. Zijn volgende idee is een stoel voor buiten die je kunt opvouwen.',
    'In de garage staat een machine die automatisch eieren pelt. Hij doet het, maar je krijgt het ei niet terug. Floor heeft er geld in gestoken en vraagt elke week hoe het ervoor staat.',
  ] },
  truida: { rol: 'Koningin van de moestuin', verhaal: [
    'Truida won negen jaar achter elkaar de pompoenwedstrijd. In het tiende jaar won Hilde. Sindsdien staat er een hek om Truida haar moestuin, met een bel eraan en een bordje dat over een hond gaat. Er is geen hond.',
    'Ze praat tegen haar planten en doet ook hun antwoorden. Wie op bezoek komt, gaat naar huis met courgettes, of je nu wilt of niet. In augustus doen de buren daarom de gordijnen dicht.',
  ] },
  hilde: { rol: 'Gepensioneerd bibliothecaresse', verhaal: [
    'Hilde werkte veertig jaar in de bibliotheek en kan iemand stil krijgen met één wenkbrauw. Ze weet nog precies wie welk boek nooit heeft teruggebracht. Barend staat voor ƒ 312,50 in haar schriftje.',
    'Op haar pensioen begon ze uit verveling met pompoenen. Ze las er één boek over en won meteen de wedstrijd. Over wat ze in de gieter deed, wil ze niets zeggen. Het boek is uitgeleend, zegt ze, aan zichzelf.',
  ] },
  hendrika: { rol: 'Pianiste met weinig geduld', verhaal: [
    'Hendrika gaf pianoles tot haar piano van twee hoog naar beneden kwam. Nu geeft ze les op een keukentafel waar ze de toetsen op heeft getekend. Ze hoort nog steeds elke fout.',
    'Ze gaat nooit voor drieën naar bed en is voor twaalven niet aanspreekbaar. Daarom kijkt ze zo. Het is niet persoonlijk, behalve bij Balthasar. Op feestjes vraagt altijd iemand of ze iets wil spelen. Dan speelt ze vier-op-een-rij.',
  ] },
  door: { rol: 'Notaris die van drama houdt', verhaal: [
    'Door is notaris en leest de saaiste akte voor alsof het een thriller is. Bij de verkoop van een garagebox viel ooit iemand flauw van de spanning. Na afloop vroeg de koper om een extra handtekening, voor thuis.',
    'Ze kent van beide families alle papieren. Ook dat ene over de ladder. Ze mag er niets over zeggen, en begint daar op elk feest zelf over.',
  ] },
  gijsbert: { rol: 'Controleur van bijna alles', verhaal: [
    'Gijsbert controleert voor zijn werk of andere controleurs goed controleren. Thuis gaat dat door. In zijn koelkast staat alles op datum, en in zijn binnenzak zit een rolmaat waarmee hij stukken taart eerlijk verdeelt.',
    'Hij is één keer in zijn leven te laat gekomen, in 2009, door een open brug. Hij heeft toen een brief geschreven aan de brug. Er kwam nooit antwoord. Dat zit hem nog steeds dwars.',
  ] },
  floor: { rol: 'Buschauffeur met haast', verhaal: [
    'Floor rijdt lijn 14 en is altijd te vroeg. Passagiers die op tijd zijn, zien haar vooral van achteren. Haar record is elf minuten te vroeg op de eindhalte, met niemand in de bus.',
    'De pet is van een klant die hem liet liggen. Ze bewaart hem, zegt ze, tot de eigenaar zich meldt. Dat is nu zes jaar geleden. Haar spaargeld zit in een eierpelmachine. Daar praat ze liever niet over.',
  ] },
  postbode: { rol: 'Gastrol. Weet waar iedereen woont', verhaal: [
    'De postbode leest nooit andermans ansichtkaarten. Wel zegt hij soms dat het weer in Portugal tegenvalt, voordat je de kaart hebt gezien.',
    'Hij is in dit dorp al 23 keer uitgenodigd om even binnen te komen, en heeft 23 keer ja gezegd. Daarom komt de post hier pas om half zes.',
  ] },
  buurvrouw: { rol: 'Gastrol. Kwam alleen even kijken', verhaal: [
    'De buurvrouw houdt niet van roddelen, maar vindt wel dat je het moet weten. Ze heeft een verrekijker voor de vogels. In haar straat zitten geen vogels.',
    'Ze kwam ooit een kopje suiker lenen en bleef tot het kerstontbijt. Het kopje staat nog bij haar thuis, met de suiker er nog in.',
  ] },
  schipper: { rol: 'Gastrol. Wordt snel zeeziek', verhaal: [
    'De schipper heeft wel een boot en een baard, maar geen zeebenen. Zolang de touwen vastzitten, gaat het goed. Hij ligt daarom al twaalf jaar aan dezelfde kade.',
    'Barend geeft hem ongevraagd advies over varen. De schipper knikt dan en houdt zich vast aan de reling. Zijn droom is een huisje in de bergen.',
  ] },
  taartbezorger: { rol: 'Gastrol. De slagroom moet koel blijven', verhaal: [
    'De taartbezorger heeft in vier jaar maar één taart laten vallen. Dat was de bruidstaart van zijn eigen baas. Hij werkt daar nog, maar mag niet meer door de voordeur.',
    'Hij wacht altijd tot de taart wordt aangesneden, voor het geval er een stuk over is. Er is nooit een stuk over. Toch blijft hij het proberen.',
  ] },
};

const DEMONAAM = new Map([...DEMOFAMILIE.leden, ...DEMOFAMILIE.gasten].map((l) => [l.id, l.naam]));
/** Alleen als het echt het verzonnen personage is. Heeft iemand een gastrol een eigen naam gegeven, dan hoort het verhaal er niet meer bij. */
export const personageVan = (l: Pick<Familielid, 'id' | 'naam'>): Personage | null => (DEMONAAM.get(l.id) === l.naam ? PERSONAGES[l.id] ?? null : null);
