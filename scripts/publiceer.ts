// Zet de app met het nieuwste familiepakket op de site. Met --proef gebeurt alles behalve het publiceren.
// Het pakket komt uit prive/pakket/ of Downloads. Het gaat nooit in git: dit script stuurt dist/ rechtstreeks naar de hosting.
import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { hash } from '../server/index.ts';
import { leesCode, leesPakket, maakCode, openPakket, schrijfPakket, volgPakketOp } from '../src/family/pakket.ts';
import { toegangssleutel } from '../src/opslag/scorebord.ts';
import { datumVan, morgenVan } from '../src/spel/dag.ts';

const proef = process.argv.includes('--proef');
const MAP = 'prive/pakket';
const LAATST = join(MAP, 'gepubliceerd.json');
mkdirSync(MAP, { recursive: true });

const nieuwste = [MAP, join(homedir(), 'Downloads')]
  .filter((m) => existsSync(m))
  .flatMap((m) => readdirSync(m).filter((b) => /^familiepakket.*\.json$/.test(b)).map((b) => join(m, b)))
  .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
const oud = existsSync(LAATST) ? leesPakket(readFileSync(LAATST, 'utf8')) : null;
if (!nieuwste && !oud) console.log('Nog geen familiepakket gevonden: de site speelt met de demofamilie.');
else {
  const vandaag = datumVan(Date.now());
  const klaar = nieuwste ? volgPakketOp(oud, leesPakket(readFileSync(nieuwste, 'utf8')).delen[0]!, vandaag, morgenVan(vandaag)) : oud!;
  // Na het verwijderen van iemand: laat ook het vorige pakket meteen weg. De zaak van vandaag kan dan verschillen.
  if (process.argv.includes('--zonder-vorige')) klaar.delen = [{ ...klaar.delen[0]!, vanaf: '' }];
  writeFileSync('public/pakket.json', schrijfPakket(klaar.delen));
  console.log(`Pakket: ${nieuwste ?? 'het vorige'}, geldt voor de dagelijkse zaak ${klaar.delen[0]!.vanaf ? `vanaf ${klaar.delen[0]!.vanaf}` : 'meteen'}.`);
}
// De server krijgt alleen een hash van de sleutels. De codes zelf blijven in prive/.
const lees = (b: string) => (existsSync(join(MAP, b)) ? readFileSync(join(MAP, b), 'utf8').split('\n')[0]!.trim() : '');
const code = leesCode(lees('code.txt'));
if (existsSync('public/pakket.json')) {
  if (!code) throw new Error('Zet de familiecode op de eerste regel van prive/pakket/code.txt.');
  await openPakket(readFileSync('public/pakket.json', 'utf8'), code);
}
const site = lees('code.txt') && readFileSync(join(MAP, 'code.txt'), 'utf8').split('\n')[1]?.split('#')[0];
if (!lees('beheer.txt')) {
  const b = maakCode() + maakCode();
  writeFileSync(join(MAP, 'beheer.txt'), `${b}\n${site ?? ''}#/beheer/${b}\n`);
}
const toegang = code ? await hash(await toegangssleutel(code)) : '';
const beheer = await hash(lees('beheer.txt'));
const doe = (opdracht: string) => execSync(opdracht, { stdio: 'inherit' });
doe('npm run build');
doe('npm run privacy');
if (proef) console.log('Proef klaar. Er is niets gepubliceerd.');
else {
  doe('npx wrangler@4 d1 migrations apply familiezaak --remote');
  doe(`npx wrangler@4 deploy --var TOEGANG:${toegang} --var BEHEER:${beheer}`);
  if (existsSync('public/pakket.json')) copyFileSync('public/pakket.json', LAATST);
}
