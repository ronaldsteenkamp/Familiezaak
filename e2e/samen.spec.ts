import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { maakCode, schrijfPakket, versleutel, volgPakketOp } from '../src/family/pakket.ts';
import { familie, losOp, past, sluit, speelVandaag, toestel, zaken } from './hulp.ts';

test('twee toestellen zien dezelfde dagelijkse zaak, ook na een nieuw pakket', async ({ browser }, info) => {
  const code = maakCode();
  const een = volgPakketOp(null, await versleutel(familie('Oud'), code), '2026-12-20', '2026-12-21');
  const site = { tekst: schrijfPakket(een.delen) as string | null };
  const a = await toestel(browser, site);
  const b = await toestel(browser, site, 'America/New_York');

  // Toestel a komt binnen met de link: de code is meteen weg uit het adres.
  await a.p.goto(`/#/mee/${code}`);
  await expect(a.p.getByRole('heading', { name: 'Je doet mee' })).toBeVisible();
  expect(a.p.url()).not.toContain(code);
  await past(a.p);
  await a.p.screenshot({ path: `e2e/beelden/meedoen-${info.project.name}.png`, fullPage: true });
  // Toestel b typt hem in, met kleine letters en spaties.
  await b.p.goto('/');
  await expect(b.p.getByRole('button', { name: 'Ik heb een familiecode' })).toHaveCount(0);
  await b.p.getByRole('button', { name: 'Gezichten en namen aanpassen' }).click();
  await b.p.getByRole('button', { name: 'Ik heb een familiecode' }).click();
  await b.p.getByLabel('Familiecode').fill(maakCode());
  await b.p.getByRole('button', { name: 'Doe mee' }).click();
  await expect(b.p.getByRole('alert')).toContainText('Deze code past niet');
  await b.p.getByLabel('Familiecode').fill('te kort');
  await b.p.getByRole('button', { name: 'Doe mee' }).click();
  await expect(b.p.getByRole('alert')).toContainText('geen hele familiecode');
  await b.p.getByLabel('Familiecode').fill(code.toLowerCase().replace(/(.{5})/g, '$1 '));
  await b.p.getByRole('button', { name: 'Doe mee' }).click();
  await expect(b.p.getByRole('heading', { name: 'Je doet mee' })).toBeVisible();

  const za = await speelVandaag(a.p);
  // Nu komt er een nieuw pakket. Wie vandaag nog moet spelen, krijgt nog steeds de zaak van a.
  const twee = volgPakketOp(een, await versleutel({ ...familie('Nieuw'), leden: familie('Nieuw').leden.slice(1) }, code), '2026-12-27', '2026-12-28');
  site.tekst = schrijfPakket(twee.delen);
  await b.p.goto('/#/');
  await expect.poll(() => b.p.evaluate(() => localStorage.getItem('familiezaak.pakket'))).toContain('Nieuwb');
  const zb = await speelVandaag(b.p);
  expect(zb.zaak).toEqual(za.zaak);
  // Een toestel dat vandaag pas meedoet ook.
  const c = await toestel(browser, site, 'Asia/Tokyo');
  await c.p.goto(`/#/mee/${code}`);
  await expect(c.p.getByRole('heading', { name: 'Je doet mee' })).toBeVisible();
  expect((await speelVandaag(c.p)).zaak).toEqual(za.zaak);

  // De volgende dag speelt iedereen met de nieuwe familie, en de zaak van gisteren blijft bewaard.
  for (const t of [a, b]) await t.p.clock.setFixedTime(new Date('2026-12-27T23:00:05Z'));
  const ma = await speelVandaag(a.p);
  expect(ma.id).toContain('dag-2026-12-28');
  expect((await speelVandaag(b.p)).zaak).toEqual(ma.zaak);
  expect(await zaken(a.p)).toHaveLength(2);
  expect(JSON.stringify(ma.zaak)).not.toContain('"p-0"');
  await sluit(a.c, b.c, c.c);
});

test('dagelijkse zaak en feestzaak uitspelen en het resultaat delen', async ({ browser }, info) => {
  const code = maakCode();
  const site = { tekst: schrijfPakket([await versleutel(familie('Lid'), code)]) };
  const { c, p } = await toestel(browser, site);
  await c.grantPermissions(['clipboard-read', 'clipboard-write']);
  await p.goto(`/#/mee/${code}`);
  await p.getByRole('button', { name: 'Naar het album' }).click();
  await expect(p.locator('[data-dag="feest"]')).toContainText('Hoera');
  await past(p);
  await p.screenshot({ path: `e2e/beelden/vandaag-${info.project.name}.png`, fullPage: true });
  await p.getByRole('button', { name: 'Speel de feestzaak' }).click();
  await p.getByRole('button', { name: 'Begin met zoeken' }).click({ timeout: 20_000 });
  await expect(p.locator('[data-wie="p-3"]')).toBeVisible();
  const [z] = await zaken(p);
  await losOp(p, 7, z!.zaak.dader);
  await expect(p.getByText('Van ons allemaal.')).toBeVisible();
  await p.getByRole('button', { name: 'Deel je resultaat' }).click();
  await expect(p.getByText('Gekopieerd.')).toBeVisible();
  const tekst = await p.evaluate(() => navigator.clipboard.readText());
  expect(tekst.replace(/\r/g, '')).toMatch(/^De Familiezaak van zondag 27 december\nFeestzaak, 7×7\nOpgelost in 0:\d\d, 7 hints, 0 fouten\nhttp:\/\/localhost:4190\/$/);
  await past(p);
  await p.screenshot({ path: `e2e/beelden/feest-${info.project.name}.png`, fullPage: true });
  await p.getByRole('button', { name: 'Naar het album' }).click();
  await expect(p.locator('[data-dag="feest"]').getByRole('button', { name: 'Bekijk de onthulling' })).toBeVisible();

  // De familie van het toestel halen wist namen en gezichten, ook uit de oude zaak.
  await p.getByRole('button', { name: 'Bekijk de familie' }).click();
  await p.screenshot({ path: `e2e/beelden/uit-pakket-${info.project.name}.png`, fullPage: true });
  await p.getByRole('button', { name: 'Haal de familie van dit toestel' }).click();
  await p.getByRole('button', { name: 'Haal de familie weg' }).click();
  await expect(p.getByRole('heading', { name: 'Nieuwe zaak' })).toBeVisible();
  const rest = await p.evaluate(() => JSON.stringify({ ...localStorage })) + JSON.stringify(await zaken(p));
  expect(rest).not.toMatch(/Lid[a-j]/);
  expect(rest).not.toMatch(/Links|Hoera|Van ons/);
  await sluit(c);
});

test('pakket maken, uitnodigen met QR, en op een ander toestel meedoen', async ({ browser }, info) => {
  const site = { tekst: null as string | null };
  const { c, p } = await toestel(browser, site);
  await p.goto('/#/familie');
  const bestand = JSON.stringify(familie('Eigen'));
  await p.locator('input[type=file]').setInputFiles({ name: 'familie.json', mimeType: 'application/json', buffer: Buffer.from(bestand) });
  await p.getByRole('button', { name: 'Feestzaken aanpassen' }).click();
  await p.getByRole('button', { name: 'Voeg een feestzaak toe' }).click();
  const feest = p.locator('[data-feest]').last();
  await feest.getByLabel('Maand').selectOption({ label: 'januari' });
  await feest.getByLabel('Dag').selectOption('31');
  await feest.getByLabel('Maand').selectOption({ label: 'februari' });
  await expect(feest.getByLabel('Dag')).toHaveValue('29');
  await feest.getByLabel('Boodschap').fill('Een geheime boodschap');
  await past(p);
  await p.screenshot({ path: `e2e/beelden/feesten-${info.project.name}.png`, fullPage: true });
  await p.getByRole('button', { name: 'Terug naar de familie' }).click();
  await p.getByRole('button', { name: 'Familiepakket en code' }).click();
  await expect(p.getByRole('button', { name: 'Maak het pakket' })).toBeDisabled();
  await p.getByRole('switch', { name: /vindt het goed/ }).check();
  const wacht = p.waitForEvent('download');
  await p.getByRole('button', { name: 'Maak het pakket' }).click();
  site.tekst = readFileSync(await (await wacht).path(), 'utf8');
  expect(site.tekst).not.toMatch(/Eigena|geheime|Links/);
  await expect(p.getByRole('img', { name: 'QR-code om mee te doen' })).toBeVisible();
  await past(p);
  await p.screenshot({ path: `e2e/beelden/pakket-${info.project.name}.png`, fullPage: true });
  const code = (await p.locator('[data-code]').getAttribute('data-code'))!;
  const ander = await toestel(browser, site);
  await ander.p.goto(`/#/mee/${code}`);
  await expect(ander.p.getByText('Eigena')).toBeVisible();
  // De maker doet zelf ook mee, en heeft dan een eigen versie en het pakket.
  await p.goto(`/#/mee/${code}`);
  await expect(p.getByRole('heading', { name: 'Je doet mee' })).toBeVisible();
  expect((await speelVandaag(ander.p)).zaak).toEqual((await speelVandaag(p)).zaak);
  await sluit(c, ander.c);
});

test('na één bezoek start en speelt de app zonder internet', async ({ browser }) => {
  const code = maakCode();
  const c = await browser.newContext({ baseURL: 'http://localhost:4190', serviceWorkers: 'allow', viewport: { width: 390, height: 844 } });
  const tekst = schrijfPakket([await versleutel(familie('Los'), code)]);
  await c.route('**/pakket.json', (r) => r.fulfill({ contentType: 'application/json', body: tekst }));
  const p = await c.newPage();
  await p.goto(`/#/mee/${code}`);
  await expect(p.getByRole('heading', { name: 'Je doet mee' })).toBeVisible();
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await c.unroute('**/pakket.json');
  await c.setOffline(true);
  await p.goto('/');
  await p.reload();
  await expect(p.getByRole('heading', { name: 'De Familiezaak' })).toBeVisible();
  await speelVandaag(p);
  await expect(p.locator('[data-wie]', { hasText: 'Los' }).first()).toBeVisible();
  await sluit(c);
});
