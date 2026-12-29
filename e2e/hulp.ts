import { expect, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { DEMOFAMILIE } from '../src/family/demo.ts';
import type { Familie } from '../src/family/model.ts';
import type { maakServer } from '../tests/server.ts';

export const past = async (p: Page) => expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
/** Dezelfde gezichten met andere namen en nummers, zoals bij een echte familie. */
export const familie = (voor: string): Familie => ({
  ...DEMOFAMILIE,
  kanten: { A: 'de familie Links', B: 'de familie Rechts' },
  leden: DEMOFAMILIE.leden.map((l, i) => ({ ...l, id: `p-${i}`, naam: `${voor}${'abcdefghij'[i]}` })),
  // Een feestzaak van 5 bij 5 uit een ouder pakket: die wordt nu 7 bij 7.
  feesten: [{ id: 'f-1', datum: '12-27', voor: 'p-3', titel: 'Hoera', boodschap: 'Van ons allemaal.', locatie: 'tuin', n: 5, toon: 'mild' }],
});
export const ZONDAG = new Date('2026-12-27T10:00:00Z');

/** Een los toestel met een eigen klok, tijdzone en opslag. `site` is wat er op dat moment gepubliceerd is. */
export async function toestel(browser: Browser, site: { tekst: string | null }, tijdzone = 'Europe/Amsterdam', nu = ZONDAG, server?: Awaited<ReturnType<typeof maakServer>>) {
  const c = await browser.newContext({ baseURL: 'http://localhost:4190', timezoneId: tijdzone, viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await c.route('**/pakket.json', (r) => (site.tekst ? r.fulfill({ contentType: 'application/json', body: site.tekst }) : r.fulfill({ status: 404, body: 'Not found' })));
  await c.route('**/api/**', async (r) => {
    if (!server) return r.fulfill({ status: 503, body: '{}' });
    const q = r.request();
    const u = new URL(q.url());
    const x = await server.vraag(q.method(), u.pathname + u.search, q.postData(), q.headers().authorization?.slice(7) ?? '');
    return r.fulfill({ status: x.status, contentType: 'application/json', body: x.tekst });
  });
  const p = await c.newPage();
  p.on('pageerror', (e) => { throw e; });
  p.on('console', (m) => { if (/Content Security Policy/.test(m.text())) throw new Error(m.text()); });
  await p.clock.setFixedTime(nu);
  return { c, p };
}
export const zaken = (p: Page) => p.evaluate(() => new Promise<{ id: string; zaak: { oplossing: unknown; aanwijzingen: unknown; dader: string }; dag?: { soort: string } }[]>((goed) => {
  const r = indexedDB.open('familiezaak', 1);
  r.onsuccess = () => { const q = r.result.transaction('spellen').objectStore('spellen').getAll(); q.onsuccess = () => { r.result.close(); goed(q.result); }; };
}));
export const speelVandaag = async (p: Page) => {
  await p.goto('/#/');
  await p.getByRole('button', { name: 'Speel de zaak van vandaag' }).click();
  await p.getByRole('button', { name: 'Begin met zoeken' }).click({ timeout: 20_000 });
  await expect(p.getByRole('grid')).toBeVisible();
  return (await zaken(p)).find((z) => z.id === decodeURIComponent(p.url().split('#/zaak/')[1]!))!;
};
/** Zet iedereen die nog niet staat op de goede plek, met het toetsenbord. Werkt op elk bord. */
export const zetAlles = async (p: Page, hints = false) => {
  const id = decodeURIComponent(p.url().split('#/zaak/')[1] ?? '');
  const alle = await zaken(p);
  const { oplossing } = (alle.find((z) => z.id === id) ?? alle.at(-1)!).zaak as { oplossing: Record<string, [number, number]> };
  const n = Object.keys(oplossing).length;
  for (const [wie, [r, k]] of Object.entries(oplossing)) {
    if (await p.locator(`[data-persoon="${wie}"]`).count()) continue;
    if (hints) {
      await p.getByRole('button', { name: 'Hint', exact: true }).click();
      await p.getByRole('button', { name: 'Hint sluiten' }).click();
    }
    const foto = p.locator(`[data-wie="${wie}"]`);
    if ((await foto.getAttribute('aria-pressed')) !== 'true') await foto.click();
    await p.locator(`[data-cel="${r * n + k}"]`).focus();
    await p.keyboard.press('Shift+Enter');
    await expect(p.locator(`[data-persoon="${wie}"]`)).toHaveCount(1);
  }
};
export const losOp = async (p: Page, n: number, dader: string) => {
  await zetAlles(p, true);
  await expect(p.locator('[data-persoon]')).toHaveCount(n);
  await p.getByRole('button', { name: 'Beschuldig de dader' }).click();
  await p.locator(`[data-dader="${dader}"]`).click();
};
export const sluit = (...c: BrowserContext[]) => Promise.all(c.map((x) => x.close()));
