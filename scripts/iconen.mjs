// Tekent het icoon van de app: een albumfoto met een silhouet, bekeken door een vergrootglas.
import { chromium } from '@playwright/test';

const INKT = '#2a2320';
const teken = (rand) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#3b3330"/>
<g transform="translate(256 256) scale(${rand ? 0.76 : 1}) translate(-256 -256)">
<g transform="rotate(-7 230 236)"><rect x="66" y="58" width="322" height="356" fill="#f9f6ef"/><rect x="94" y="86" width="266" height="256" fill="#dfae45"/>
<path d="M116 342c4-74 48-100 111-100s107 26 111 100z" fill="#b8402f" stroke="${INKT}" stroke-width="13" stroke-linejoin="round"/>
<path d="M172 176c0-44 24-66 55-66s55 22 55 66-24 84-55 84-55-40-55-84z" fill="#e6aa86" stroke="${INKT}" stroke-width="13"/>
<path d="M168 180c-10-60 20-88 60-88s70 28 58 88c-8-26-20-38-34-44-24 14-60 6-84 44z" fill="${INKT}"/>
<path d="M54 112V46h66zM334 46h66v66zM54 360v66h66zM400 360v66h-66z" fill="#d6cfc1"/></g>
<path d="M392 400l62 66" stroke="${INKT}" stroke-width="50" stroke-linecap="round"/><path d="M394 402l58 62" stroke="#b8402f" stroke-width="24" stroke-linecap="round"/>
<circle cx="338" cy="338" r="82" fill="#f3eee4" fill-opacity=".9" stroke="${INKT}" stroke-width="40"/><circle cx="338" cy="338" r="82" fill="none" stroke="#fff" stroke-width="14"/>
<path d="M296 356h84M296 318h84M322 292v92M356 292v92" stroke="${INKT}" stroke-width="11" stroke-linecap="round"/></g></svg>`;

const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PAD });
for (const [naam, maat, rand] of [['icoon-180', 180], ['icoon-192', 192], ['icoon-512', 512], ['icoon-rand-512', 512, true]]) {
  const p = await b.newPage({ viewport: { width: maat, height: maat } });
  await p.setContent(`<style>*{margin:0}svg{display:block;width:100vw}</style>${teken(rand)}`);
  await p.screenshot({ path: `public/${naam}.png` });
}
await b.close();
