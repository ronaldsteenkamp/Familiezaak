// Schermfoto van een pagina: node scripts/beeld.mjs <pad> <uitvoer.png> [breedte] [hoogte] [heel]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [pad, uit, b = 1140, h = 900, heel] = process.argv.slice(2);
const server = await createServer({ server: { port: 5197 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PAD });
const p = await browser.newPage({ viewport: { width: +b, height: +h }, deviceScaleFactor: +b < 500 ? 2 : 1.4 });
p.on('pageerror', (e) => console.error('FOUT', e.message));
p.on('console', (m) => m.type() === 'error' && console.error(m.text()));
await p.goto(server.resolvedUrls.local[0] + pad, { waitUntil: 'networkidle' });
await p.screenshot({ path: uit, fullPage: !!heel });
await browser.close();
await server.close();
process.exit();
