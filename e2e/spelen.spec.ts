import { expect, test, type Page } from '@playwright/test';
import { zetAlles } from './hulp.ts';

type Opgeslagen = { id: string; zaak: { n: number; dader: string; slachtoffer: string; oplossing: Record<string, [number, number]> }; bord: { plaatsen: Record<string, number>; notities: Record<string, number[]> }; hints: number };
const spellen = (p: Page) =>
  p.evaluate(() => new Promise<Opgeslagen[]>((goed) => {
    const r = indexedDB.open('familiezaak', 1);
    r.onsuccess = () => { const q = r.result.transaction('spellen').objectStore('spellen').getAll(); q.onsuccess = () => { r.result.close(); goed(q.result); }; };
  }));
const midden = async (p: Page, c: number) => {
  const v = (await p.locator(`[data-cel="${c}"]`).boundingBox())!;
  return { x: v.x + v.width / 2, y: v.y + v.height / 2 };
};
const tik = async (p: Page, c: number) => { const m = await midden(p, c); await p.touchscreen.tap(m.x, m.y); };
const houd = async (p: Page, c: number, ms = 520) => {
  const m = await midden(p, c);
  await p.mouse.move(m.x, m.y);
  await p.mouse.down();
  await p.waitForTimeout(ms);
  await p.mouse.up();
};
const wie = (p: Page, id: string) => p.locator(`[data-wie="${id}"]`);
const pastOpScherm = async (p: Page) => {
  const m = await p.evaluate(() => {
    const tekst = [...document.querySelectorAll('body *')].filter((e) => [...e.childNodes].some((k) => k.nodeType === 3 && k.textContent!.trim()) && e.getBoundingClientRect().width > 0);
    const maat = (e: Element) => {
      const svg = e.closest('svg');
      return parseFloat(getComputedStyle(e).fontSize) * (svg && e.tagName === 'text' ? svg.getBoundingClientRect().width / svg.viewBox.baseVal.width : 1);
    };
    const afgekapt = [...document.querySelectorAll('.strook, .gereedschap, .foto, .blad')].filter((e) => e.scrollHeight > e.clientHeight + 1 || e.getBoundingClientRect().bottom > innerHeight + 1);
    return { breder: document.documentElement.scrollWidth > innerWidth, kleinst: Math.min(...tekst.map(maat)), afgekapt: afgekapt.map((e) => e.className + ' ' + e.textContent!.slice(0, 60)) };
  });
  expect(m.breder).toBe(false);
  expect(m.kleinst).toBeGreaterThan(9.8);
  expect(m.afgekapt).toEqual([]);
};
const nieuweZaak = async (p: Page, niveau: string | RegExp, locatie: string) => {
  await p.goto('/');
  // Op het beginscherm loot de app de plaats; hier kiezen we hem zelf.
  await p.getByRole('button', { name: 'Stel zelf een zaak samen' }).click();
  await p.getByRole('button', { name: niveau }).click();
  await p.getByRole('button', { name: locatie }).click();
  await p.getByRole('button', { name: 'Maak de zaak' }).click();
  await expect(p.getByRole('heading', { name: 'De verdachten' })).toBeVisible({ timeout: 15_000 });
  await expect(p.getByRole('grid')).toHaveCount(0);
  await p.getByRole('button', { name: 'Begin met zoeken' }).click({ timeout: 20_000 });
  await expect(p.getByRole('grid')).toBeVisible();
  const [s] = await spellen(p);
  const plek = Object.fromEntries(Object.entries(s!.zaak.oplossing).map(([id, [r, k]]) => [id, r * s!.zaak.n + k]));
  return { ...s!.zaak, plek, ids: Object.keys(plek) };
};
const rondAf = async (p: Page, z: { dader: string; ids: string[]; slachtoffer: string }) => {
  await p.getByRole('button', { name: 'Beschuldig de dader' }).click();
  const fout = z.ids.find((id) => id !== z.dader && id !== z.slachtoffer)!;
  await p.locator(`[data-dader="${fout}"]`).click();
  await expect(p.getByRole('status').last()).toContainText('was het niet');
  await p.getByRole('button', { name: 'Beschuldig de dader' }).click();
  await p.locator(`[data-dader="${z.dader}"]`).click();
  await expect(p.getByRole('img', { name: 'Zaak gesloten' })).toBeVisible();
};

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

test('hele zaak van 7 bij 7, met notities, sluiten, hervatten en onthulling', async ({ page: p }, info) => {
  const z = await nieuweZaak(p, /^Normaal/, 'Woonboot');
  await pastOpScherm(p);
  // Elke aanwijzing past in de strook.
  for (const id of z.ids) { await wie(p, id).click(); await pastOpScherm(p); }
  const [a, b, c] = z.ids as [string, string, string];
  await wie(p, a).click();
  await tik(p, z.plek[a]!);
  await expect(p.locator(`[data-notitie="${a}"]`)).toHaveCount(1);
  await houd(p, z.plek[a]!);
  await expect(p.locator(`[data-persoon="${a}"]`)).toHaveCount(1);
  await expect(p.locator('[data-auto]').first()).toBeVisible();
  const auto = await p.locator('[data-auto]').count();
  // De hele rij en kolom, ook de vakjes met een meubel.
  expect(auto).toBe(12);
  await p.getByRole('button', { name: 'Terug', exact: true }).click();
  await expect(p.locator('[data-auto]')).toHaveCount(0);
  await expect(p.locator(`[data-notitie="${a}"]`)).toHaveCount(1);
  await houd(p, z.plek[a]!);
  await expect(p.locator('[data-auto]')).toHaveCount(auto);
  await wie(p, b).click();
  await houd(p, z.plek[b]!);
  await p.screenshot({ path: `e2e/beelden/spel-7-${info.project.name}.png` });

  // App sluiten en opnieuw openen.
  await p.reload();
  await expect(p.locator('[data-persoon]')).toHaveCount(2);
  await p.goto('/');
  await p.locator('.dossier').first().click();
  await expect(p.locator('[data-persoon]')).toHaveCount(2);

  // Verkeerd neerzetten: controleren zegt alleen dat er iets niet klopt.
  await p.getByRole('button', { name: 'Controleer' }).click();
  await expect(p.getByRole('status').last()).toHaveText('Tot nu toe klopt alles.');
  for (const id of z.ids.slice(2)) { await wie(p, id).click(); await houd(p, z.plek[id]!); }
  await expect(p.locator('[data-persoon]')).toHaveCount(7);
  await pastOpScherm(p);
  void c;
  await rondAf(p, z);
  await p.waitForTimeout(1200);
  await p.screenshot({ path: `e2e/beelden/onthulling-${info.project.name}.png` });
  await p.reload();
  await expect(p.getByRole('img', { name: 'Zaak gesloten' })).toBeVisible();
});

test('10 bij 10 zonder inzoomen: richten, schuiven en loslaten', async ({ page: p }, info) => {
  const z = await nieuweZaak(p, /^Duivels/, 'Woonboot');
  await pastOpScherm(p);
  const vak = (await p.locator('[data-cel="0"]').boundingBox())!;
  expect(vak.width).toBeGreaterThan(33);
  for (const id of z.ids) { await wie(p, id).click(); await pastOpScherm(p); }

  // Vinger neer op een verkeerd vakje, schuiven en pas bij loslaten telt het.
  const [a] = z.ids as [string];
  await wie(p, a).click();
  const doel = z.plek[a]!;
  const van = await midden(p, doel === 0 ? 11 : 0);
  const naar = await midden(p, doel);
  await p.mouse.move(van.x, van.y);
  await p.mouse.down();
  await p.waitForTimeout(600);
  await expect(p.locator('.richtbalk')).toBeVisible();
  await p.mouse.move(naar.x, naar.y, { steps: 5 });
  await expect(p.locator('.richtbalk')).toContainText(`Rij ${Math.floor(doel / 10) + 1}, kolom ${(doel % 10) + 1}`);
  await expect(p.locator('[data-notitie]')).toHaveCount(0);
  await p.screenshot({ path: `e2e/beelden/richten-10-${info.project.name}.png` });
  await p.mouse.up();
  await expect(p.locator(`[data-notitie="${a}"]`)).toHaveCount(1);

  // Buiten het bord loslaten doet niets.
  await p.mouse.move(van.x, van.y);
  await p.mouse.down();
  await p.mouse.move(180, 700, { steps: 4 });
  await p.mouse.up();
  await expect(p.locator('[data-notitie]')).toHaveCount(1);

  for (const id of z.ids.slice(1, 6)) { await wie(p, id).click(); await tik(p, z.plek[z.ids[7]!]!); }
  await p.getByRole('button', { name: 'Potlood' }).click();
  for (const id of z.ids.slice(0, 4)) { await wie(p, id).click(); await tik(p, z.plek[id]!); }
  await expect(p.locator('[data-persoon]')).toHaveCount(4);
  await p.screenshot({ path: `e2e/beelden/spel-10-${info.project.name}.png` });
  for (const id of z.ids.slice(4)) { await wie(p, id).click(); await tik(p, z.plek[id]!); }
  await expect(p.locator('[data-persoon]')).toHaveCount(10);
  await rondAf(p, z);
});

test('een hint legt uit en licht op, maar zet niemand neer', async ({ page: p }, info) => {
  const z = await nieuweZaak(p, /^Moeilijk/, 'Huis Kwast');
  const bord = () => p.locator('.bordvak > svg').evaluate((e) => e.innerHTML);
  const begin = await bord();
  for (const id of z.ids) {
    await wie(p, id).click();
    await pastOpScherm(p);
    // Iemand kiezen licht niets op.
    expect(await bord()).toBe(begin);
  }
  let opgelicht = 0;
  for (let i = 0; i < 8; i++) {
    await p.getByRole('button', { name: 'Hint', exact: true }).click();
    const kaart = p.getByRole('dialog', { name: 'Hint' });
    await expect(kaart.locator('li').first()).toBeVisible();
    await expect(kaart.getByRole('button')).toHaveCount(1);
    await expect(kaart).not.toContainText(/rij \d+, kolom \d+/);
    if ((await bord()) !== begin) opgelicht++;
    if (i === 1) await p.screenshot({ path: `e2e/beelden/hint-8-${info.project.name}.png` });
    await kaart.getByRole('button', { name: 'Hint sluiten' }).click();
  }
  expect(opgelicht).toBe(8);
  expect(await bord()).toBe(begin);
  // Dezelfde hint opnieuw bekijken telt één keer.
  await expect.poll(async () => (await spellen(p))[0]!.hints).toBe(1);
  // Geplaatst is doorgestreept, behalve wat over een ander gaat, en weer weg als iemand van het bord gaat.
  const id = z.ids.find((x) => x !== z.slachtoffer)!;
  if ((await wie(p, id).getAttribute('aria-pressed')) !== 'true') await wie(p, id).click();
  const zinnen = p.locator('.vel.aan .zin');
  const namen = await p.locator('[data-wie] .naam').allTextContents();
  const aantal = (await zinnen.allTextContents()).filter((t) => ![...namen, 'iemand'].some((n) => t.includes(n))).length;
  await expect(p.locator('.vel.aan .zin.af')).toHaveCount(0);
  await houd(p, z.plek[id]!);
  await expect(p.locator('.vel.aan .zin.af')).toHaveCount(aantal);
  await p.screenshot({ path: `e2e/beelden/doorgestreept-${info.project.name}.png` });
  await p.getByRole('button', { name: 'Terug', exact: true }).click();
  await expect(p.locator('.vel.aan .zin.af')).toHaveCount(0);
  await zetAlles(p);
  await rondAf(p, z);
});

test('uitleg van begin tot eind', async ({ page: p }, info) => {
  await p.goto('/');
  await p.screenshot({ path: `e2e/beelden/album-${info.project.name}.png`, fullPage: true });
  await p.getByRole('button', { name: 'Start de uitleg' }).click();
  await p.getByRole('button', { name: 'Verder' }).click();
  await p.getByRole('button', { name: 'Verder' }).click();
  // Ook met de adresbalk in beeld blijven de gezichten groot.
  const vol = p.viewportSize()!;
  await p.setViewportSize({ width: vol.width, height: vol.height - 80 });
  expect((await p.locator('.fotos .plaat').first().boundingBox())!.width).toBeGreaterThan(75);
  await p.setViewportSize(vol);
  const naam = await p.locator('.uitlegger b').first().innerText();
  await p.locator('.foto', { hasText: naam }).click();
  const [, r, k] = /rij (\d), kolom (\d)/.exec(await p.locator('.uitlegger').innerText())!;
  await p.screenshot({ path: `e2e/beelden/uitleg-${info.project.name}.png` });
  await houd(p, (+r! - 1) * 4 + +k! - 1);
  await p.getByRole('button', { name: 'Verder' }).click();
  await expect(p.locator('.uitlegger')).toContainText('notitie');
  await zetAlles(p, true);
  await p.getByRole('button', { name: 'Beschuldig de dader' }).click();
  await p.locator('[data-dader="cokkie"]').click();
  await expect(p.getByRole('heading', { name: 'Cokkie was het!' })).toBeVisible();
  await p.getByRole('button', { name: 'Naar het album' }).click();
  await expect(p.getByRole('button', { name: 'Start de uitleg' })).toHaveCount(0);
});

test('toetsenbord, gum, kruisje, vakje met meubel en grote tekst', async ({ page: p }) => {
  const z = await nieuweZaak(p, /^Normaal/, 'Tuinfeest');
  await p.locator('[data-cel="0"]').focus();
  await p.keyboard.press('Enter');
  await expect(p.getByRole('status').last()).toContainText(/Hier staat .+, dus geen persoon/);
  await wie(p, z.ids[0]!).click();
  await p.locator('[data-cel="0"]').focus();
  const doel = z.plek[z.ids[0]!]!;
  for (let i = 0; i < Math.floor(doel / 7); i++) await p.keyboard.press('ArrowDown');
  for (let i = 0; i < doel % 7; i++) await p.keyboard.press('ArrowRight');
  await p.keyboard.press('Shift+Enter');
  await expect(p.locator('[data-persoon]')).toHaveCount(1);
  await p.getByRole('button', { name: 'Kruisje' }).click();
  const leeg = z.plek[z.ids[1]!]!;
  await tik(p, leeg);
  await expect(p.locator(`[data-kruis="${leeg}"]`)).toHaveCount(1);
  await p.getByRole('button', { name: 'Controleer' }).click();
  await expect(p.getByRole('status').last()).toHaveText('Er klopt iets niet.');
  await p.getByRole('button', { name: 'Gum' }).click();
  await tik(p, leeg);
  await tik(p, doel);
  await expect(p.locator('[data-kruis], [data-persoon], [data-auto]')).toHaveCount(0);
  await p.getByRole('button', { name: 'Menu' }).click();
  await p.getByText('Grote tekst').click();
  await p.keyboard.press('Escape');
  expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await p.getByRole('button', { name: 'Controleer' }).scrollIntoViewIfNeeded();
  await expect(p.getByRole('button', { name: 'Controleer' })).toBeInViewport();
});

test('de foto\'s houden hun grootte, wat er ook in de strook staat, en de knoppen zitten vast aan het bord', async ({ page: p }) => {
  for (const niveau of [/^Normaal/, /^Duivels/]) {
    const z = await nieuweZaak(p, niveau, 'Woonboot');
    const maten = () => p.evaluate(() => JSON.stringify([...document.querySelectorAll('.fotos .plaat, .strook, .gereedschap')].map((e) => { const v = e.getBoundingClientRect(); return [v.x, v.y, v.width, v.height].map(Math.round); })));
    const begin = await maten();
    for (const id of z.ids) { await wie(p, id).click(); expect(await maten()).toBe(begin); }
    const onder = await p.evaluate(() => document.querySelector('.gereedschap')!.getBoundingClientRect().top - document.querySelector('.bordvak')!.getBoundingClientRect().bottom);
    expect(Math.abs(onder)).toBeLessThan(2);
    expect((await p.locator('.fotos .plaat').first().boundingBox())!.width).toBeGreaterThan(44);
    await p.goto('/');
    await p.getByRole('button', { name: 'Zaak verwijderen' }).click();
    await p.getByRole('button', { name: 'Verwijder deze zaak' }).click();
    await expect(p.locator('.dossier')).toHaveCount(0);
  }
});

test('eerst het verhaal, met de klok stil, en later terug te lezen', async ({ page: p }, info) => {
  await p.goto('/');
  await expect(p.getByRole('button', { name: 'Woonboot' })).toHaveCount(0);
  await p.getByRole('button', { name: 'Open een nieuwe zaak' }).click();
  await expect(p.getByRole('dialog').getByRole('button', { name: /×/ })).toHaveText(['Normaal7×7', 'Moeilijk8×8', 'Duivels10×10']);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `e2e/beelden/niveaus-${info.project.name}.png` });
  await p.getByRole('button', { name: /^Normaal/ }).click();
  await expect(p.getByRole('heading', { name: 'De verdachten' })).toBeVisible({ timeout: 15_000 });
  expect((await p.locator('.verhaal').innerText()).length).toBeGreaterThan(500);
  expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(p.getByRole('button', { name: 'Begin met zoeken' })).toBeInViewport();
  await p.screenshot({ path: `e2e/beelden/begin-${info.project.name}.png` });
  await p.waitForTimeout(1500);
  expect((await spellen(p))[0]).toMatchObject({ seconden: 0 });
  await p.getByRole('button', { name: 'Begin met zoeken' }).click();
  await p.getByRole('button', { name: 'Menu' }).click();
  await p.getByRole('button', { name: 'Lees het verhaal' }).click();
  await p.getByRole('button', { name: 'Terug naar het bord' }).click();
  await expect(p.getByRole('grid')).toBeVisible();
  await p.reload();
  await expect(p.getByRole('grid')).toBeVisible();
});

test('tik op een foto voor het verhaal van een verzonnen personage', async ({ page: p }, info) => {
  await p.goto('/#/familie');
  await expect(p.locator('[data-personage]')).toHaveCount(15);
  await p.locator('[data-personage="hendrika"]').click();
  await expect(p.getByRole('dialog')).toContainText('vier-op-een-rij');
  await p.waitForTimeout(300);
  await p.screenshot({ path: `e2e/beelden/personage-${info.project.name}.png` });
  await p.keyboard.press('Escape');
  await p.goto('/');
  await p.getByRole('button', { name: 'Open een nieuwe zaak' }).click();
  await p.getByRole('button', { name: /^Normaal/ }).click();
  await p.locator('.verdachten button').first().click({ timeout: 20_000 });
  await expect(p.getByRole('dialog').locator('.personagekop')).toBeVisible();
  await p.keyboard.press('Escape');
  await p.locator('.polaroid button').click();
  await expect(p.getByRole('dialog').locator('.personagekop')).toBeVisible();
  await p.keyboard.press('Escape');
  await p.locator('.verdachten').scrollIntoViewIfNeeded();
  await expect(p.getByText('Tik op een foto')).toBeVisible();
});

test('als app: installeren, scherm aan en geen tekst selecteren', async ({ page: p }) => {
  await p.addInitScript(() => {
    const w = window as unknown as { sloten: number; gevraagd: number };
    w.sloten = 0; w.gevraagd = 0;
    Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { w.sloten++; return { released: true }; } } });
  });
  await p.goto('/');
  await expect(p.getByRole('button', { name: 'Start de uitleg' })).toBeVisible();
  const sloten = () => p.evaluate(() => (window as unknown as { sloten: number }).sloten);
  expect(await sloten()).toBeGreaterThan(0);
  const eerst = await sloten();
  // De telefoon liet het slot los: de volgende tik vraagt het opnieuw.
  await p.getByRole('heading', { name: 'De Familiezaak' }).click();
  expect(await sloten()).toBeGreaterThan(eerst);
  expect(await p.evaluate(() => getComputedStyle(document.querySelector('h1')!).userSelect)).toBe('none');
  // Nergens een vlak dat oplicht bij een tik.
  expect(await p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).getPropertyValue('-webkit-tap-highlight-color') !== 'rgba(0, 0, 0, 0)').length)).toBe(0);
  await expect(p.getByRole('button', { name: 'Installeer de app' })).toHaveCount(0);
  // Zonder knop van de browser staat er hoe het via het menu kan.
  await expect(p.locator('.installeerstrook')).toContainText('drie puntjes');
  // Bij de instellingen staat altijd een knop, die het dan uitlegt.
  await p.getByRole('button', { name: 'Instellingen' }).click();
  const inst = p.getByRole('dialog');
  await inst.getByRole('button', { name: 'Installeer de app' }).click();
  await expect(inst.locator('.installeer')).toContainText('drie puntjes');
  await p.screenshot({ path: `e2e/beelden/instellingen-${test.info().project.name}.png` });
  await p.keyboard.press('Escape');
  await p.evaluate(() => dispatchEvent(Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt: async () => { (window as unknown as { gevraagd: number }).gevraagd++; } })));
  await p.getByRole('button', { name: 'Installeer de app' }).click();
  expect(await p.evaluate(() => (window as unknown as { gevraagd: number }).gevraagd)).toBe(1);
  await expect(p.getByRole('button', { name: 'Installeer de app' })).toHaveCount(0);
  await p.goto('/#/mee');
  expect(await p.locator('input, textarea').first().evaluate((e) => getComputedStyle(e).userSelect)).toBe('text');
});

for (const niveau of ['Normaal', 'Moeilijk', 'Duivels'])
  test(`de apotheek als plaats delict: ${niveau}`, async ({ page: p }, info) => {
    const z = await nieuweZaak(p, new RegExp(`^${niveau}`), 'Apotheek');
    for (const id of z.ids) { await wie(p, id).click(); await pastOpScherm(p); }
    if (z.n === 10) await p.getByRole('button', { name: 'Potlood' }).click();
    for (const id of z.ids) {
      await wie(p, id).click();
      if (z.n === 10) await tik(p, z.plek[id]!);
      else await houd(p, z.plek[id]!);
      if (id === z.ids[2]) await p.screenshot({ path: `e2e/beelden/apotheek-${z.n}-${info.project.name}.png` });
    }
    await rondAf(p, z);
  });

for (const [i, naam] of ['Kasteel', 'Camping', 'Museum', 'Nachttrein', 'Ruimtestation', 'Skihut', 'Circus', 'Boerderij'].entries())
  test(`nieuwe plaats delict: ${naam}`, async ({ page: p }, info) => {
    // Per locatie een ander bord; op het tweede toestel weer een ander.
    const niveau = ['Normaal', 'Moeilijk', 'Duivels'][(i + (info.project.name.startsWith('360') ? 0 : 1)) % 3]!;
    const z = await nieuweZaak(p, new RegExp(`^${niveau}`), naam);
    await pastOpScherm(p);
    for (const id of z.ids.slice(0, 3)) { await wie(p, id).click(); await pastOpScherm(p); }
    await p.screenshot({ path: `e2e/beelden/plek-${naam}-${info.project.name}.png` });
  });
