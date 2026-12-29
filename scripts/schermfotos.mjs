// Maakt de schermfoto's voor de README, altijd met de verzonnen demofamilie: node scripts/schermfotos.mjs (na npm run build)
import { chromium } from '@playwright/test';
import { copyFileSync, mkdirSync } from 'node:fs';
import { preview } from 'vite';

const URL = 'http://localhost:4199';
const server = await preview({ preview: { port: 4199, strictPort: true }, logLevel: 'error' });
const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PAD });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block' });
// Zonder pakket en scorebord, zodat er nooit iets echts op de foto staat.
await p.route('**/pakket.json', (r) => r.fulfill({ status: 404, body: '' }));
await p.route('**/api/**', (r) => r.fulfill({ status: 503, body: '{}' }));
// Vaste dag met een zaak van 7×7, zodat de foto's steeds hetzelfde zijn.
await p.clock.setFixedTime(new Date('2026-12-27T10:00:00Z'));
mkdirSync('schetsen/schermfotos', { recursive: true });
const foto = async (naam) => {
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(900);
  await p.screenshot({ path: `schetsen/schermfotos/${naam}.png` });
};
const knop = (name) => p.getByRole('button', { name, exact: true });
const zaak = () => p.evaluate(() => new Promise((goed) => {
  const r = indexedDB.open('familiezaak', 1);
  r.onsuccess = () => { const q = r.result.transaction('spellen').objectStore('spellen').getAll(); q.onsuccess = () => goed(q.result[0].zaak); };
}));
const zet = async (van, tot) => {
  const plekken = Object.entries((await zaak()).oplossing);
  for (const [wie, [rij, kolom]] of plekken.slice(van, tot)) {
    const foto = p.locator(`[data-wie="${wie}"]`);
    if ((await foto.getAttribute('aria-pressed')) !== 'true') await foto.click();
    await p.locator(`[data-cel="${rij * plekken.length + kolom}"]`).focus();
    await p.keyboard.press('Shift+Enter');
  }
};

await p.goto(URL);
await knop('Speel de zaak van vandaag').waitFor();
await foto('album');
await knop('Speel de zaak van vandaag').click();
await knop('Begin met zoeken').waitFor();
await foto('begin');
await knop('Begin met zoeken').click();
await p.getByRole('grid').waitFor();
await zet(0, 3);
await p.locator('.fotos .foto').nth(1).click();
await foto('spelen');
await zet(3, 7);
await knop('Beschuldig de dader').click();
const { dader } = await zaak();
await p.locator(`[data-dader="${dader}"]`).click();
await p.locator('.daderfoto').waitFor();
await p.waitForTimeout(1500);
await foto('onthulling');
await p.goto(`${URL}/#/huizen`);
await knop('Verbouw een voorbeeld').click();
await foto('huis');
// Deze drie staan ook in het installatievenster van Android.
for (const naam of ['album', 'begin', 'spelen']) copyFileSync(`schetsen/schermfotos/${naam}.png`, `public/scherm-${naam}.png`);
await b.close();
await server.close();
process.exit();
