import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { zetAlles } from './hulp.ts';

test.beforeEach(({ page }) => { page.on('pageerror', (e) => { throw e; }); });
const past = async (p: Page) => expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
const NAMEN = ['Testje', 'Proefje', 'Voorbeeld', 'Monster', 'Schets'];

async function voerIn(p: Page) {
  await p.goto('/');
  await p.getByRole('button', { name: 'Gezichten en namen aanpassen' }).click();
  await p.getByRole('button', { name: 'Begin met jullie familie' }).click();
  await p.getByLabel('Eerste familie').fill('de familie Links');
  await p.getByLabel('Tweede familie').fill('de familie Rechts');
  for (const [i, naam] of NAMEN.entries()) {
    await p.getByRole('button', { name: `Toevoegen aan ${i % 2 ? 'Rechts' : 'Links'}` }).click();
    await p.getByLabel('Naam', { exact: true }).fill(naam);
    if (i) await p.getByRole('button', { name: 'Terug naar de familie' }).click();
    else {
      await p.getByLabel('Motief').fill('Een eigen motief.');
      await p.getByLabel('Bekentenis').fill('Een eigen bekentenis.');
      await p.getByRole('button', { name: 'Gezicht', exact: true }).click();
      await p.getByRole('button', { name: 'Bril en baard' }).click();
      await p.getByRole('group', { name: 'Bril', exact: true }).getByRole('button', { name: 'Rond' }).click();
      await p.getByRole('button', { name: 'Terug naar de familie' }).click();
    }
  }
}

test('eigen familie invoeren, spelen, wijzigen en verwijderen', async ({ page: p }, info) => {
  await voerIn(p);
  await past(p);
  await p.screenshot({ path: `e2e/beelden/familie-${info.project.name}.png`, fullPage: true });
  // Alleen de eerste mag de dader zijn. Twee gasten vullen aan.
  for (const naam of NAMEN.slice(1)) {
    await p.locator('[data-lid]', { hasText: naam }).click();
    await p.getByRole('button', { name: 'Gegevens' }).click();
    await p.getByRole('switch', { name: 'Mag de dader zijn' }).uncheck();
    await p.getByRole('button', { name: 'Terug naar de familie' }).click();
  }
  // De taartbezorger blijft thuis, dus voor het grootste bord is er iemand te weinig.
  await p.locator('[data-lid="taartbezorger"]').click();
  await p.getByRole('button', { name: 'Gegevens' }).click();
  await p.getByRole('switch', { name: 'Doet mee' }).uncheck();
  await p.getByRole('button', { name: 'Terug naar de familie' }).click();
  await p.reload();
  await expect(p.locator('[data-lid]')).toHaveCount(10);
  await p.getByRole('button', { name: 'Terug naar het album' }).click();
  await p.getByRole('button', { name: 'Open een nieuwe zaak' }).click();
  await expect(p.getByText('Er is nog 1 persoon nodig voor 10×10.')).toBeVisible();
  await expect(p.getByRole('button', { name: /^Duivels/ })).toBeDisabled();
  // Vaste loting: een moordzaak, want daar hoort de eigen bekentenis bij.
  await p.evaluate(() => { Math.random = () => 0; });
  await p.getByRole('button', { name: /^Normaal/ }).click();
  await p.getByRole('button', { name: 'Begin met zoeken' }).click();
  await expect(p.locator('[data-wie]')).toHaveCount(7);
  for (const naam of NAMEN) await expect(p.locator('[data-wie]', { hasText: naam })).toBeVisible();
  await p.locator('[data-wie]', { hasText: 'Testje' }).click();
  await expect(p.locator('.vel.aan .over')).toHaveText('Links · een bril');
  const zaak = p.url();

  // Bril af, andere naam en iemand weg: de lopende zaak blijft kloppen.
  await p.goto('/#/familie');
  await p.locator('[data-lid]', { hasText: 'Testje' }).click();
  await p.getByRole('button', { name: 'Bril en baard' }).click();
  await p.getByRole('group', { name: 'Bril', exact: true }).getByRole('button', { name: 'Geen' }).click();
  await p.getByRole('button', { name: 'Terug naar de familie' }).click();
  await p.locator('[data-lid]', { hasText: 'Schets' }).click();
  await p.getByRole('button', { name: 'Gegevens' }).click();
  await p.getByRole('button', { name: 'Verwijder Schets' }).click();
  await p.getByRole('button', { name: 'Verwijder', exact: true }).click();
  await expect(p.locator('[data-lid]')).toHaveCount(9);
  await p.goto(zaak);
  await expect(p.locator('[data-wie]')).toHaveCount(7);
  await p.locator('[data-wie]', { hasText: 'Testje' }).click();
  await expect(p.locator('.vel.aan .over')).toHaveText('Links · een bril');
  await zetAlles(p);
  await p.getByRole('button', { name: 'Beschuldig de dader' }).click();
  await p.locator('[data-dader]', { hasText: 'Testje' }).click();
  await expect(p.getByText('Een eigen bekentenis.')).toBeVisible();
  await expect(p.getByText('Een eigen motief.')).toBeVisible();
});

test('familie overzetten met een bestand', async ({ page: p, browser }) => {
  await voerIn(p);
  const wacht = p.waitForEvent('download');
  await p.getByRole('button', { name: 'Maak een bestand' }).click();
  const pad = await (await wacht).path();
  expect(JSON.parse(readFileSync(pad, 'utf8')).leden).toHaveLength(5);
  const ander = await (await browser.newContext()).newPage();
  await ander.goto(new URL('/#/familie', p.url()).href);
  await ander.locator('input[type=file]').setInputFiles({ name: 'kapot.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') });
  await expect(ander.getByRole('alert')).toContainText('geen familiebestand');
  await ander.locator('input[type=file]').setInputFiles(pad);
  await expect(ander.locator('[data-lid]', { hasText: 'Monster' })).toBeVisible();
  // Een tweede keer vervangt pas na bevestiging.
  await ander.locator('input[type=file]').setInputFiles(pad);
  await ander.getByRole('button', { name: 'Vervang de familie' }).click();
  await expect(ander.getByText('5 familieleden ingelezen.')).toBeVisible();
  await ander.context().close();
});

test('avatarmaker: elk onderdeel past op het scherm', async ({ page: p }, info) => {
  await voerIn(p);
  await p.locator('[data-lid]', { hasText: 'Proefje' }).click();
  for (const groep of ['Hoofd', 'Haar', 'Ogen', 'Neus en mond', 'Bril en baard', 'Kleding', 'Hoed', 'Versiering', 'Verkleden', 'Achtergrond']) {
    await p.getByRole('button', { name: groep, exact: true }).click();
    await past(p);
    if (groep === 'Haar' || groep === 'Verkleden' || groep === 'Hoed' || groep === 'Achtergrond') await p.screenshot({ path: `e2e/beelden/maker-${groep}-${info.project.name}.png`, fullPage: true });
  }
  await p.getByRole('button', { name: 'Hoed', exact: true }).click();
  await p.getByRole('button', { name: 'Pet', exact: true }).click();
  await p.getByRole('button', { name: 'Verras me' }).click();
  await p.getByRole('button', { name: 'Zet terug' }).click();
  await expect(p.getByRole('button', { name: 'Pet', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await p.getByRole('button', { name: 'Gegevens' }).click();
  await expect(p.getByText('In aanwijzingen: een hoofddeksel.')).toBeVisible();
  await past(p);
  await p.screenshot({ path: `e2e/beelden/gegevens-${info.project.name}.png`, fullPage: true });
});

test('huisdier, eigen voorwerp en zelf samengestelde zaak', async ({ page: p }, info) => {
  await voerIn(p);
  await p.getByRole('button', { name: 'Dieren en spullen aanpassen' }).click();
  await p.getByRole('button', { name: 'Voeg een huisdier toe' }).click();
  await p.locator('[data-dier]').getByLabel('Naam').fill('Pluis');
  await p.locator('[data-dier]').getByLabel('Soort').selectOption('kat');
  await p.getByRole('button', { name: 'Voeg een voorwerp toe' }).click();
  await past(p);
  await p.screenshot({ path: `e2e/beelden/tekeningen-${info.project.name}.png` });
  await p.getByRole('dialog').getByRole('button', { name: 'houten stoel' }).click();
  await p.locator('[data-ding="stoel"]').getByRole('textbox').fill('piepende stoel');
  await expect(p.getByText('“Was direct naast de piepende stoel.”')).toBeVisible();
  await past(p);
  await p.screenshot({ path: `e2e/beelden/spullen-${info.project.name}.png`, fullPage: true });
  await p.goto('/');
  await p.getByRole('button', { name: 'Stel zelf een zaak samen' }).click();
  await p.getByRole('button', { name: /^Normaal/ }).click();
  await p.getByRole('button', { name: 'Huis Links' }).click();
  for (const naam of ['Testje', 'Proefje', 'Voorbeeld', 'Monster', 'Schets', 'postbode', 'buurvrouw', 'schipper']) await p.locator('[data-mee]', { hasText: naam }).click();
  await expect(p.getByRole('alert')).toContainText('maar er passen er 7');
  await p.locator('[data-mee]', { hasText: 'Schets' }).click();
  await p.getByLabel('Slachtoffer').selectOption({ label: 'Monster' });
  await p.getByLabel('Dader').selectOption({ label: 'Proefje' });
  await p.getByLabel('Wapen').selectOption('ukelele');
  await p.getByLabel('Titel').fill('Een heel lange proeftitel erbij');
  await p.getByLabel('Inleiding').fill('Woord '.repeat(23));
  await p.getByLabel('Slottekst').fill('Eigen slot van de zaak.');
  await past(p);
  await p.screenshot({ path: `e2e/beelden/maken-${info.project.name}.png`, fullPage: true });
  await p.getByRole('button', { name: 'Maak de zaak' }).click();
  await p.getByRole('button', { name: 'Begin met zoeken' }).click();
  await expect(p.locator('[data-wie]')).toHaveCount(7);
  await expect(p.getByRole('heading', { name: 'Een heel lange proeftitel erbij' })).toBeVisible();
  await expect(p.getByRole('gridcell', { name: /Pluis de kat/ })).toHaveCount(1);
  expect(await p.getByRole('gridcell', { name: /piepende stoel/ }).count()).toBeGreaterThan(0);
  expect(await p.locator('.blad').evaluate((e) => e.scrollHeight <= e.clientHeight + 1)).toBe(true);
  await p.screenshot({ path: `e2e/beelden/eigen-zaak-${info.project.name}.png` });
  // Dier weg uit de familie: deze zaak houdt hem.
  const zaak = p.url();
  await p.goto('/#/spullen');
  await p.getByRole('button', { name: 'Verwijder Pluis' }).click();
  await p.goto(zaak);
  await expect(p.getByRole('gridcell', { name: /Pluis de kat/ })).toHaveCount(1);
  await zetAlles(p);
  await p.getByRole('button', { name: 'Beschuldig de dader' }).click();
  await p.locator('[data-dader]', { hasText: 'Proefje' }).click();
  await expect(p.getByText('Eigen slot van de zaak.')).toBeVisible();
});

test('avatars uit een bestand toevoegen zonder iets te overschrijven', async ({ page: p }) => {
  await voerIn(p);
  const uiterlijk = { huid: '#f1c4a6', haar: '#6d4b33', kapsel: 'golven', hoofd: 'ovaal', wenkbrauwen: 'recht', ogen: 'amandel', oogkleur: '#4e83b8', neus: 'rechtrond', mond: 'tanden', baard: 'snorretje', kleding: 'jas', kleur: '#2f4668', achtergrond: '#dba53f' };
  const buffer = Buffer.from(JSON.stringify({ kanten: { A: '', B: '' }, gasten: [], leden: [{ id: 'p-01', naam: '', kant: 'B', uiterlijk }] }));
  await p.locator('input[type=file]').setInputFiles({ name: 'avatars.json', mimeType: 'application/json', buffer });
  await p.getByRole('button', { name: 'Voeg toe aan de familie' }).click();
  await expect(p.getByText('1 toegevoegd, 0 gezichten bijgewerkt.')).toBeVisible();
  await expect(p.locator('[data-kant] [data-lid]')).toHaveCount(NAMEN.length + 1);
  await expect(p.locator('[data-kant="B"] [data-lid="p-01"]')).toBeVisible();
  await expect(p.locator('[data-lid]', { hasText: 'Testje' })).toBeVisible();
});

test('een vriend toevoegen en als dader kiezen', async ({ page: p }, info) => {
  await voerIn(p);
  await p.getByRole('button', { name: 'Toevoegen aan vrienden' }).click();
  await p.getByLabel('Naam', { exact: true }).fill('Kameraad');
  await expect(p.getByRole('group', { name: 'Hoort bij' }).getByRole('button', { name: 'Vrienden' })).toHaveAttribute('aria-pressed', 'true');
  await p.getByRole('button', { name: 'Terug naar de familie' }).click();
  await expect(p.locator('[data-kant="vrienden"] [data-lid]')).toHaveCount(1);
  await p.screenshot({ path: `e2e/beelden/vrienden-${info.project.name}.png`, fullPage: true });
  await p.goto('/#/maken');
  await p.getByRole('button', { name: /^Normaal/ }).click();
  await p.getByLabel('Dader').selectOption({ label: 'Kameraad' });
  await p.getByRole('button', { name: 'Maak de zaak' }).click();
  await p.getByRole('button', { name: 'Begin met zoeken' }).click();
  await expect(p.locator('[data-wie]')).toHaveCount(7);
  await expect(p.locator('[data-wie]', { hasText: 'Kameraad' })).toBeVisible();
});

test('een onaffe familie laten liggen, met de standaardpersonages spelen en weer verder gaan', async ({ page: p }, info) => {
  await p.goto('/#/familie');
  await p.getByRole('button', { name: 'Begin met jullie familie' }).click();
  await p.getByRole('button', { name: 'Toevoegen aan vrienden' }).click();
  await p.getByLabel('Naam', { exact: true }).fill('Testje');
  await p.getByRole('button', { name: 'Terug naar de familie' }).click();
  await p.getByRole('button', { name: 'Speel met de standaardpersonages' }).click();
  await expect(p.getByText('Jullie eigen familie, met 1 persoon, is bewaard.')).toBeVisible();
  await expect(p.getByRole('button', { name: 'Lees een bestand' })).toHaveCount(0);
  await past(p);
  await p.screenshot({ path: `e2e/beelden/standaard-${info.project.name}.png` });
  await p.reload();
  await p.getByRole('button', { name: 'Terug naar het album' }).click();
  await p.getByRole('button', { name: 'Open een nieuwe zaak' }).click();
  await p.getByRole('button', { name: /^Normaal/ }).click();
  await p.getByRole('button', { name: 'Begin met zoeken' }).click();
  await expect(p.getByRole('grid')).toBeVisible();
  await expect(p.locator('[data-wie]', { hasText: 'Testje' })).toHaveCount(0);
  await p.goto('/#/familie');
  await p.getByRole('button', { name: 'Ga verder met jullie familie' }).click();
  await expect(p.locator('[data-lid]', { hasText: 'Testje' })).toBeVisible();
  // Ook vanaf het album, zolang de familie te klein is.
  await p.getByRole('button', { name: 'Terug naar het album' }).click();
  await p.getByRole('button', { name: 'Open een nieuwe zaak' }).click();
  await p.getByRole('dialog').getByRole('button', { name: 'Speel met de standaardpersonages' }).click();
  await expect(p.getByRole('button', { name: /^Normaal/ })).toBeEnabled();
});

test('een kostuum met één tik, en weer terug', async ({ page: p }, info) => {
  await voerIn(p);
  await p.locator('[data-lid]', { hasText: 'Proefje' }).click();
  await p.getByRole('button', { name: 'Gezicht', exact: true }).click();
  const voor = await p.evaluate(() => localStorage.getItem('familiezaak.familie'));
  await p.getByRole('button', { name: 'Verkleden' }).click();
  await p.getByRole('button', { name: 'Piraat' }).click();
  await past(p);
  await p.screenshot({ path: `e2e/beelden/verkleden-${info.project.name}.png` });
  await p.getByRole('button', { name: 'Hoed', exact: true }).click();
  await expect(p.getByRole('button', { name: 'Piraat' })).toHaveAttribute('aria-pressed', 'true');
  await p.screenshot({ path: `e2e/beelden/hoeden-${info.project.name}.png` });
  await p.getByRole('button', { name: 'Zet terug' }).click();
  expect(await p.evaluate(() => localStorage.getItem('familiezaak.familie'))).toBe(voor);
});
