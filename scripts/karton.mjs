// Tekent de papierkorrel van het album: karton.png (donker) en papier.png (licht).
import { chromium } from '@playwright/test';
const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM_PAD});
for(const [n,k,l,s] of [['karton','#3b3330',1,'.45 -.24'],['papier','#f3eee4',.35,'.3 -.17']]){const p=await b.newPage({viewport:{width:128,height:128}});
await p.setContent(`<body style="margin:0;background:${k}"><svg width="128" height="128" style="display:block"><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ${l} 0 0 0 0 ${l} 0 0 0 0 ${l} 0 0 0 ${s}"/></filter><rect width="128" height="128" filter="url(#n)"/></svg>`);
await p.screenshot({path:`src/ui/${n}.png`})}await b.close();
