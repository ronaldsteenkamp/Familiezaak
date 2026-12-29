import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { losOp, past, zaken } from './hulp.ts';

test.beforeEach(({ page }) => { page.on('pageerror', (e) => { throw e; }); });
/** Veegt in één beweging over vakjes. */
const veeg = async (p: Page, ...cellen: number[]) => {
  for (const [i, c] of cellen.entries()) {
    const b = (await p.locator(`[data-cel="${c}"]`).boundingBox())!;
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    if (!i) await p.mouse.down();
  }
  await p.mouse.up();
};
const tik = (p: Page, c: number) => veeg(p, c);
const kamer = async (p: Page, naam: string, ...vegen: number[][]) => {
  await p.getByRole('button', { name: 'Kamer toevoegen' }).click();
  await p.getByRole('dialog').getByRole('button', { name: naam, exact: true }).click();
  await p.evaluate(() => scrollTo(0, 0));
  for (const v of vegen) await veeg(p, ...v);
};
const ding = async (p: Page, soort: string, ...cellen: number[]) => {
  await p.locator(`[data-ding="${soort}"]`).click();
  for (const c of cellen) await tik(p, c);
};

test('een huis natekenen, laten controleren en erin spelen tot het einde', async ({ page: p }, info) => {
  test.setTimeout(90_000);
  await p.goto('/');
  await p.getByRole('button', { name: 'Stel zelf een zaak samen' }).click();
  await p.getByRole('button', { name: 'Teken je eigen huis' }).click();
  await expect(p.getByText('Meet het niet te precies')).toBeVisible();
  await p.getByRole('button', { name: 'Begin leeg' }).click();
  await expect(p.getByText('Teken minstens 3 kamers.')).toBeVisible();
  await expect(p.getByRole('button', { name: 'Controleer dit huis' })).toBeDisabled();

  await kamer(p, 'woonkamer', [0, 2], [9, 7], [14, 16]);
  await kamer(p, 'keuken', [3, 4], [11, 10]);
  await kamer(p, 'hal', [17, 18], [23, 24], [30, 31]);
  await kamer(p, 'slaapkamer', [21, 22], [29, 28]);
  // Een eigen naam, en één veeg te veel ongedaan maken.
  await p.getByRole('button', { name: 'Kamer toevoegen' }).click();
  await p.getByRole('dialog').getByRole('button', { name: 'Iets anders' }).click();
  await p.getByLabel('Naam van de kamer').fill('hobbyhok');
  await p.getByRole('group', { name: 'Lidwoord' }).getByRole('button', { name: 'het' }).click();
  await expect(p.getByText('“Was in het hobbyhok.”')).toBeVisible();
  await p.screenshot({ path: `e2e/beelden/huis-kamer-${info.project.name}.png` });
  await p.getByRole('button', { name: 'Klaar', exact: true }).click();
  await p.evaluate(() => scrollTo(0, 0));
  await veeg(p, 25, 32);
  await veeg(p, 0, 2);
  await expect(p.locator('[data-cel="1"]')).toHaveAttribute('aria-label', 'rij 1, kolom 2, hobbyhok');
  await p.getByRole('button', { name: 'Ongedaan maken' }).click();
  await expect(p.locator('[data-cel="1"]')).toHaveAttribute('aria-label', 'rij 1, kolom 2, woonkamer');
  await past(p);
  await p.screenshot({ path: `e2e/beelden/huis-kamers-${info.project.name}.png`, fullPage: true });

  await p.getByRole('button', { name: 'Spullen' }).click();
  await ding(p, 'bank', 0);
  await ding(p, 'stoel', 16, 11);
  await ding(p, 'tafel', 8);
  await ding(p, 'plant', 14, 36);
  await ding(p, 'airfryer', 3);
  await ding(p, 'bed', 21);
  await ding(p, 'kapstok', 23);
  await ding(p, 'wasmand', 32);
  await ding(p, 'tuinstoel', 40, 12);
  await expect(p.locator('[data-cel="1"]')).toHaveAttribute('aria-label', /bank$/);
  // Vasthouden haalt een voorwerp weg, ook als er iets anders gekozen is. Loslaten zet dan niets neer.
  const bank = (await p.locator('[data-cel="1"]').boundingBox())!;
  await p.mouse.move(bank.x + 10, bank.y + 10);
  await p.mouse.down();
  await expect(p.locator('[data-cel="0"]')).toHaveAttribute('aria-label', 'rij 1, kolom 1, woonkamer');
  await p.mouse.up();
  await expect(p.locator('[data-cel="1"]')).toHaveAttribute('aria-label', 'rij 1, kolom 2, woonkamer');
  await p.getByRole('button', { name: 'Ongedaan maken' }).click();
  await expect(p.locator('[data-cel="1"]')).toHaveAttribute('aria-label', /bank$/);
  await p.getByRole('button', { name: 'Gum' }).click();
  expect((await p.locator('.tekenplek').boundingBox())!.y).toBeGreaterThanOrEqual(0);
  await tik(p, 12);
  await expect(p.locator('[data-cel="12"]')).toHaveAttribute('aria-label', 'rij 2, kolom 6, tuin');

  // Eerst een deur in de muur tussen woonkamer en keuken, dan de rest vanzelf.
  await p.getByRole('button', { name: 'Deuren', exact: true }).click();
  const b = (await p.locator('[data-cel="9"]').boundingBox())!;
  await p.mouse.click(b.x + b.width - 5, b.y + b.height / 2);
  await expect(p.getByRole('button', { name: 'Zet alle deuren en ramen opnieuw' })).toBeVisible();
  await p.mouse.click((await p.locator('[data-cel="8"]').boundingBox())!.x + 8, b.y + b.height / 2);
  await expect(p.getByText('Een deur past alleen in een muur.')).toBeVisible();
  await p.getByRole('button', { name: 'Zet alle deuren en ramen opnieuw' }).click();
  await p.getByLabel('Naam van het huis').fill('Huis van toen');
  // Alles blijft bewaard.
  await p.reload();
  await expect(p.locator('[data-cel="1"]')).toHaveAttribute('aria-label', /bank$/);
  await p.getByRole('button', { name: 'Controleer dit huis' }).click();
  await expect(p.getByText('Dit huis is klaar.')).toBeVisible({ timeout: 25_000 });
  // Het bord mag de uitslag niet bedekken.
  await p.getByText('Dit huis is klaar.').scrollIntoViewIfNeeded();
  expect(await p.getByText('Dit huis is klaar.').evaluate((e) => { const b = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(b.x + 5, b.y + 5)); })).toBe(true);
  await past(p);
  await p.screenshot({ path: `e2e/beelden/huis-klaar-${info.project.name}.png`, fullPage: true });

  await p.getByRole('button', { name: 'Naar het album', exact: true }).click();
  await p.getByRole('button', { name: 'Stel zelf een zaak samen' }).click();
  await p.locator('[data-huis]').click();
  await p.locator('.locaties').screenshot({ path: `e2e/beelden/huis-album-${info.project.name}.png` });
  await p.getByRole('button', { name: 'Maak de zaak' }).click();
  await p.getByRole('button', { name: 'Begin met zoeken' }).click({ timeout: 20_000 });
  await expect(p.getByRole('grid')).toBeVisible();
  await past(p);
  await p.screenshot({ path: `e2e/beelden/huis-spel-${info.project.name}.png` });
  const [z] = await zaken(p);

  // Het huis verdwijnt, maar de zaak blijft speelbaar.
  const zaak = p.url();
  await p.goto('/#/huizen');
  await p.getByRole('button', { name: 'Verwijder Huis van toen' }).click();
  await p.getByRole('button', { name: 'Verwijder dit huis' }).click();
  await expect(p.locator('[data-huis]')).toHaveCount(0);
  await p.goto(zaak);
  await losOp(p, 7, z!.zaak.dader);
  await expect(p.getByText('was het!')).toBeVisible();
  await p.getByRole('button', { name: 'Naar het album', exact: true }).click();
  await expect(p.locator('.dossier', { hasText: 'Huis van toen, 7×7' })).toBeVisible();
});

test('afgekeurd met uitleg, en als bestand naar een ander toestel', async ({ page: p, browser }) => {
  await p.goto('/#/huizen');
  await p.getByLabel('Grootte').selectOption('8');
  await p.getByRole('button', { name: 'Begin leeg' }).click();
  await kamer(p, 'wc', [63]);
  await kamer(p, 'hal', [62]);
  await p.getByRole('button', { name: 'Controleer dit huis' }).click();
  await expect(p.getByText('Hier zijn nog niet genoeg zaken mee te maken.')).toBeVisible({ timeout: 30_000 });
  await expect(p.getByText('beslaat 62 van de 64 vakjes')).toBeVisible();
  await p.goto('/#/');
  await expect(p.locator('[data-huis]')).toHaveCount(0);

  await p.goto('/#/huizen');
  await p.getByRole('button', { name: 'Verbouw een voorbeeld' }).click();
  await p.getByRole('button', { name: 'Controleer dit huis' }).click();
  await expect(p.getByText('Dit huis is klaar.')).toBeVisible({ timeout: 30_000 });
  const [bestand] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Bewaar dit huis als bestand' }).click()]);
  const inhoud = readFileSync(await bestand.path());
  const c = await browser.newContext({ baseURL: 'http://localhost:4190', viewport: { width: 390, height: 844 } });
  const q = await c.newPage();
  await q.goto('/#/huizen');
  const lees = (buffer: Buffer) => q.locator('input[type=file]').setInputFiles({ name: 'huis.json', mimeType: 'application/json', buffer });
  await lees(Buffer.from('{"soort":"iets"}'));
  await expect(q.getByRole('alert')).toContainText('geen huis');
  await lees(inhoud);
  await expect(q.locator('[data-huis]')).toContainText('klaar om in te spelen');
  // Met het toetsenbord: de tuinen verven zonder vinger.
  await q.locator('[data-huis] .dossier').click();
  await q.locator('[data-cel="0"]').focus();
  await q.keyboard.press('ArrowRight');
  await q.locator('[data-kamer="k2"]').click();
  await q.locator('[data-cel="1"]').press('Enter');
  const naam = (await q.locator('[data-kamer="k2"]').textContent())!;
  await expect(q.locator('[data-cel="1"]')).toHaveAttribute('aria-label', new RegExp(naam));
  await c.close();
});
