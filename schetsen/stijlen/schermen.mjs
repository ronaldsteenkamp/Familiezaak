import { chromium } from '@playwright/test';import {spawn,execSync} from 'node:child_process';import {readFileSync,existsSync} from 'node:fs';
// node stijl.mjs uitvoer css...
const [uit,...css]=process.argv.slice(2);
const s=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--port','4198','--strictPort']);const U='http://localhost:4198';
for(let i=0;i<30&&!(await fetch(U).then(r=>r.ok,()=>0));i++)await new Promise(r=>setTimeout(r,300));
const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM_PAD});
try{for(const [i,f] of (css.length?css:['']).entries()){
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1.5,serviceWorkers:'block',bypassCSP:true});const p=await c.newPage();p.setDefaultTimeout(15000);
const stijl=f?readFileSync(f,'utf8'):'';const S=[];
const kiek=async(full=false)=>{if(stijl)await p.addStyleTag({content:stijl});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250);S.push(await p.screenshot({fullPage:full,clip:full?{x:0,y:0,width:390,height:1500}:undefined}))};
await p.goto(U);await p.getByRole('heading',{name:'Nieuwe zaak'}).waitFor();await kiek(true);
await p.getByRole('button',{name:'Normaal'}).click();await p.getByRole('button',{name:'Open de zaak'}).click();await p.getByRole('grid').waitFor();
for(let k=0;k<2;k++)for(const n of ['Hint','Leg uit waarom','Toon de zet','Zet neer'])await p.getByRole('button',{name:n,exact:true}).click();
await kiek();await p.getByRole('button',{name:'Hint',exact:true}).click();await kiek();await p.getByRole('button',{name:'Leg uit waarom'}).click();
for(const n of ['Toon de zet','Zet neer'])await p.getByRole('button',{name:n,exact:true}).click();
for(let k=0;k<3;k++)for(const n of ['Hint','Leg uit waarom','Toon de zet','Zet neer'])await p.getByRole('button',{name:n,exact:true}).click();
await p.getByRole('button',{name:'Beschuldig de dader'}).click();await kiek();
const d=await p.evaluate(()=>new Promise(g=>{const r=indexedDB.open('familiezaak',1);r.onsuccess=()=>{const q=r.result.transaction('spellen').objectStore('spellen').getAll();q.onsuccess=()=>g(q.result[0].zaak.dader)}}));
await p.locator(`[data-dader="${d}"]`).click();await p.waitForTimeout(900);await kiek(true);
const q=await b.newPage({viewport:{width:2000,height:1500}});await q.setContent(`<body style="margin:0;background:#777;display:flex;gap:10px;align-items:flex-start">${S.map(x=>`<img width="390" src="data:image/png;base64,${x.toString('base64')}">`).join('')}`);await q.screenshot({path:`${uit}${'ABC'[i]}.png`});await q.close();await c.close();}
}catch(e){console.log(e.message)}await b.close();execSync(`taskkill /pid ${s.pid} /T /F`,{stdio:'ignore'});
