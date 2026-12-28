import { expect, test, type Page } from '@playwright/test';
import { maakCode, schrijfPakket, versleutel } from '../src/family/pakket.ts';
import { toegangssleutel } from '../src/opslag/scorebord.ts';
import { maakServer } from '../tests/server.ts';
import { familie, losOp, past, sluit, speelVandaag, toestel, ZONDAG } from './hulp.ts';

const doeMee = async (p: Page, code: string) => {
  await p.goto(`/#/mee/${code}`);
  await p.getByRole('button', { name: 'Naar het album', exact: true }).click();
};
const rij = (p: Page, id: string) => p.locator(`.stand [data-speler="${id}"]`);

test('twee telefoons zien elkaars score, offline telt precies één keer, en beheer', async ({ browser }, info) => {
  test.setTimeout(90_000);
  const code = maakCode();
  const site = { tekst: schrijfPakket([await versleutel(familie('Lid'), code)]) };
  const server = await maakServer(await toegangssleutel(code));
  const a = await toestel(browser, site, 'Europe/Amsterdam', ZONDAG, server);
  const b = await toestel(browser, site, 'Europe/Amsterdam', ZONDAG, server);
  await Promise.all([doeMee(a.p, code), doeMee(b.p, code)]);

  // a kiest zichzelf vooraf en speelt.
  await a.p.getByRole('button', { name: 'Doe mee op het scorebord' }).click();
  await past(a.p);
  await a.p.locator('[data-ik="p-1"]').click();
  await expect(a.p.getByText('Nog niemand heeft de zaak van vandaag opgelost.')).toBeVisible();
  const za = await speelVandaag(a.p);
  await losOp(a.p, 7, za.zaak.dader);
  await expect(a.p.locator('.dagscore')).toContainText('punten');
  await a.p.screenshot({ path: `e2e/beelden/dagscore-${info.project.name}.png`, fullPage: true });
  await a.p.getByRole('button', { name: 'Naar het scorebord' }).click();
  await expect(rij(a.p, 'p-1')).toContainText('Lidb');

  // b ziet alleen dat er iemand klaar is, en speelt daarna zonder internet.
  await b.p.getByRole('button', { name: 'Doe mee op het scorebord' }).click();
  await b.p.locator('[data-ik="p-6"]').click();
  await expect(b.p.getByText('Eén speler is al klaar.')).toBeVisible();
  await expect(b.p.locator('.stand')).toHaveCount(0);
  const zb = await speelVandaag(b.p);
  await b.c.setOffline(true);
  await b.c.route('**/api/**', (r) => r.abort());
  await losOp(b.p, 7, zb.zaak.dader);
  await expect(b.p.getByText('Je score wordt verstuurd zodra er verbinding is.')).toBeVisible();
  expect(server.db.prepare('SELECT count(*) AS n FROM scores').get()!.n).toBe(1);
  await b.c.unroute('**/api/**');
  // Eerst raakt het antwoord kwijt: de server heeft de score, maar de telefoon weet dat niet.
  let kwijt = 0;
  await b.c.route('**/api/scores', async (r) => {
    const q = r.request();
    const x = await server.vraag(q.method(), '/api/scores', q.postData(), q.headers().authorization!.slice(7));
    return kwijt++ ? r.fulfill({ status: x.status, contentType: 'application/json', body: x.tekst }) : r.abort();
  });
  await b.c.route('**/api/scores?*', async (r) => {
    const u = new URL(r.request().url());
    const x = await server.vraag('GET', u.pathname + u.search, null, r.request().headers().authorization!.slice(7));
    return r.fulfill({ status: x.status, contentType: 'application/json', body: x.tekst });
  });
  await b.c.setOffline(false);
  await expect.poll(() => kwijt).toBeGreaterThan(0);
  await b.p.getByRole('button', { name: 'Naar het scorebord' }).click();
  await expect(rij(b.p, 'p-6')).toBeVisible();
  await expect(rij(b.p, 'p-1')).toBeVisible();
  expect(server.verzoeken.filter((v) => v.startsWith('POST')).length).toBeGreaterThanOrEqual(3);
  expect(server.db.prepare("SELECT count(*) AS n FROM scores WHERE speler = 'p-6'").get()!.n).toBe(1);

  // a ziet nu ook de score van b, en de week met de familiestrijd.
  await a.p.reload();
  await expect(rij(a.p, 'p-6')).toContainText('Lidg');
  await past(a.p);
  await a.p.screenshot({ path: `e2e/beelden/bord-vandaag-${info.project.name}.png`, fullPage: true });
  const sleutel = await toegangssleutel(code);
  for (const [speler, kant, hints] of [['p-0', 'A', 0], ['p-5', 'B', 2], ['p-7', 'B', 0]] as const)
    expect((await server.vraag('POST', '/api/scores', JSON.stringify({ speler, kant, datum: '2026-12-26', zaak: 'x', n: 7, hints, fouten: 0, seconden: 700 }), sleutel)).status).toBe(200);
  await a.p.reload();
  await a.p.getByRole('button', { name: 'Week' }).click();
  await expect(a.p.locator('[data-strijd="A"]')).toContainText('Gemiddeld van 2 spelers');
  await expect(a.p.getByText('Meesterspeurder')).toBeVisible();
  await past(a.p);
  await a.p.screenshot({ path: `e2e/beelden/bord-week-${info.project.name}.png`, fullPage: true });
  for (const blad of ['Altijd', 'Reeksen']) { await a.p.getByRole('button', { name: blad }).click(); await past(a.p); }
  await a.p.screenshot({ path: `e2e/beelden/bord-reeksen-${info.project.name}.png`, fullPage: true });

  // In de database en in alle verzoeken staat geen naam.
  const inhoud = JSON.stringify(server.db.prepare('SELECT * FROM scores').all()) + server.verzoeken.join();
  expect(inhoud).not.toMatch(/Lid|Links|Rechts/);
  expect(inhoud).not.toContain(code);

  // Beheer: verkeerde code, dan de score van b bij iemand anders zetten.
  await a.p.goto('/#/beheer/verkeerd');
  await expect(a.p.getByRole('alert')).toContainText('klopt niet');
  await a.p.goto('/#/beheer/beheer-geheim');
  await a.p.getByLabel('Persoon').selectOption({ label: 'Lidg' });
  expect(a.p.url()).not.toContain('geheim');
  await a.p.screenshot({ path: `e2e/beelden/beheer-${info.project.name}.png`, fullPage: true });
  await a.p.getByRole('button', { name: 'Score van 27 december aanpassen' }).click();
  await a.p.getByLabel('Hoort bij').selectOption({ label: 'Lidj' });
  await expect(a.p.getByText('Geen scores meer.')).toBeVisible();
  expect(server.db.prepare("SELECT speler FROM scores WHERE datum = '2026-12-27' ORDER BY speler").all().map((x) => x.speler)).toEqual(['p-1', 'p-9']);
  await sluit(a.c, b.c);
});

test('na middernacht telt niet, een andere zaak ook niet, en pas na het kiezen gaat de score weg', async ({ browser }) => {
  const code = maakCode();
  const site = { tekst: schrijfPakket([await versleutel(familie('Lid'), code)]) };
  const server = await maakServer(await toegangssleutel(code));
  const { c, p } = await toestel(browser, site, 'America/New_York', new Date('2026-12-27T22:59:00Z'), server);
  await doeMee(p, code);
  const z = await speelVandaag(p);
  await p.clock.setFixedTime(new Date('2026-12-27T23:00:30Z'));
  await losOp(p, 7, z.zaak.dader);
  await expect(p.locator('.dagscore')).toContainText('telt niet mee');
  await p.getByRole('button', { name: 'Naar het album', exact: true }).click();
  server.nu = Date.parse('2026-12-27T23:00:30Z');
  // Een oefenzaak geeft geen punten.
  await p.getByRole('button', { name: 'Open een nieuwe zaak' }).click();
  await p.getByRole('button', { name: /^Normaal/ }).click();
  await p.getByRole('button', { name: 'Begin met zoeken' }).click({ timeout: 20_000 });
  await expect(p.getByRole('grid')).toBeVisible();
  const oefen = await p.evaluate(() => new Promise<{ id: string; zaak: { dader: string } }[]>((goed) => { const r = indexedDB.open('familiezaak', 1); r.onsuccess = () => { const q = r.result.transaction('spellen').objectStore('spellen').getAll(); q.onsuccess = () => goed(q.result); }; }));
  await losOp(p, 7, oefen.find((x) => p.url().includes(encodeURIComponent(x.id)))!.zaak.dader);
  await expect(p.getByText('was het!')).toBeVisible();
  await expect(p.locator('.dagscore')).toHaveCount(0);
  // De zaak van maandag telt, maar gaat pas weg als bekend is wie er speelt.
  const ma = await speelVandaag(p);
  await losOp(p, 5, ma.zaak.dader);
  expect(server.verzoeken.filter((v) => v.startsWith('POST'))).toHaveLength(0);
  await p.getByRole('button', { name: 'Zet mij op het scorebord' }).click();
  await p.locator('[data-ik="p-2"]').click();
  await expect(rij(p, 'p-2')).toBeVisible();
  expect(server.db.prepare('SELECT speler, datum FROM scores').all().map((x) => ({ ...x }))).toEqual([{ speler: 'p-2', datum: '2026-12-28' }]);
  await sluit(c);
});
