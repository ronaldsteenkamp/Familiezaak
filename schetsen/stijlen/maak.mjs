import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
const D=process.argv[2];
const font=(naam,pak,g)=>{const m=`${D}/node_modules/${pak}/files`;const f=readdirSync(m).find(x=>x.includes('latin-')&&!x.includes('latin-ext')&&x.includes(g)&&x.endsWith('normal.woff2'));return `@font-face{font-family:'${naam}';font-weight:${g==='wght'?'400 700':g};src:url(data:font/woff2;base64,${readFileSync(m+'/'+f).toString('base64')})}`};
const korrel=(a,f='.9')=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${a[0]} 0 0 0 0 ${a[0]} 0 0 0 0 ${a[0]} 0 0 0 ${a[1]} ${a[2]}'/></filter><rect width='180' height='180' filter='url(#n)'/></svg>`)}")`;
// A. Oud fotoalbum: zwartbruin karton, wit potlood, opgeplakte strookjes
const A=`${font('Hand','@fontsource/delicious-handrawn','400')}${font('Al','@fontsource/alegreya-sans','400')}${font('Al','@fontsource/alegreya-sans','700')}
:root{--inkt:#2a2320;--blad:#3b3330;--donker:#2f2826;--room:#f3eee4;--geel:#f3eee4;--rood:#b8402f;--letter:'Hand';--lees:'Al';font-size:17px}
html{background:#3b3330 ${korrel([1,.5,-.27])}}
body{color:#f1ece3}
strong,h1,h2,.kopje,.kopje *{font-weight:400;letter-spacing:0}
.thuis>header h1{font-size:2.7rem}.thuis h2{font-size:1.75rem;margin-bottom:8px}
.naam{font-weight:400!important;font-size:1.2rem;padding-top:7px}
.knop{background:#f3eee4;border:0;box-shadow:0 1px 2px #0007;font:700 1.0625rem var(--lees);padding:.7rem 1.2rem;clip-path:polygon(0 3%,1% 100%,99.5% 97%,100% 0)}
.knop.rustig,.tekstblok .knop{background:none;color:inherit;box-shadow:none;border:1.5px solid currentColor;clip-path:none}
.knop.groot,.tekstblok .knop:not(.rustig){background:#b8402f;color:#fff;border:0}
.welkom,.strook{border-left:0}
.welkom{clip-path:polygon(0 0,99% 1%,100% 99%,.6% 100%)}
.welkom .knop{background:#2a2320;color:#fff}
.vandaag{background:none;padding:0}.vandaag .plaat{transform:rotate(-2deg);width:128px}
.vandaag strong{font-size:1.5rem}
.plaat{background:#f7f3ea;padding:6px;box-shadow:0 1px 3px #0008}
.plaat i{background:#d9d3c6;width:16px;height:16px;opacity:.92}
.locaties .plaat{padding:9px}
.locaties .foto:nth-child(2n){transform:rotate(.7deg)}.locaties .foto:nth-child(2n+1){transform:rotate(-.6deg)}
.foto[aria-pressed=true] .plaat{background:#fff;outline:3px solid #fff}.foto[aria-pressed=true] .naam,.locaties .foto[aria-pressed=true] .naam{color:#fff;text-decoration:underline 2px;text-underline-offset:4px;font-weight:400}
.maten,.toon{gap:0 14px}.maten{grid-template-columns:repeat(5,auto);justify-content:space-between}.maten button,.maten button:nth-child(n+4){grid-column:auto}
.maten button,.toon button{background:none;border-bottom:1.5px solid #f1ece355;font-weight:400}.maten b{font-weight:700;font-size:.93rem}
.maten [aria-pressed=true],.toon [aria-pressed=true]{background:none;color:#fff;border-bottom:4px solid #e0644f}
.album>header h1{font-size:1.5rem}.tijd{font-weight:400;font-size:1.25rem}
.strook{clip-path:polygon(0 1%,100% 0,99.4% 100%,.5% 98.500%);padding-left:16px}.wie strong{font-size:1.35rem}
.alle{font:700 1rem var(--lees)}
.gereedschap{background:#2a2320}.gereedschap button[aria-pressed=true]{background:#f3eee4}
.hintkaart,.paneel{border-top:0;background:#f3eee4 ${korrel([.3,.3,-.17])}}.paneel-kop h2{font-size:1.6rem;font-weight:400}
.hintkaart .knop,.paneel .knop{background:#b8402f;color:#fff}
.stralen{display:none}.onthulling{background:#3b3330 ${korrel([1,.5,-.27])}!important}
.onthulling .kopje{background:none;border:0;color:#f1ece3;font-size:1.9rem}
.daderfoto{border:10px solid #f7f3ea;border-bottom-width:34px;outline:0;box-shadow:0 2px 6px #0008;rotate:-1.5deg}
.stempel{background:none;border-width:4px;color:#c02a22;border-color:#c02a22;mix-blend-mode:multiply;font-family:var(--lees);font-weight:700;bottom:1%}
.tekstblok{border-top:0;background:#f3eee4 ${korrel([.3,.3,-.17])}}.tekstblok h1{font-size:2.4rem}
blockquote{border:0;border-radius:0;background:none;padding:0;font:1.7rem/1.15 var(--letter)}
.familieknop,.dossiers li{background:none;padding-left:0}
.fotos .plaat{padding:5px}
`;
// B. Procesverbaal: lichtblauw formulier, dunne lijnen, balpen
const B=`${font('Pen','@fontsource/reenie-beanie','400')}${font('Bc','@fontsource/barlow-condensed','600')}${font('Bw','@fontsource/barlow','400')}${font('Bw','@fontsource/barlow','700')}
:root{--inkt:#1c2430;--blad:#d9e4e6;--donker:#c9d8db;--room:#fbfcfa;--geel:#1c2430;--rood:#c8322b;--letter:'Bc';--lees:'Bw'}
html{background:#dce6e7 ${korrel([.2,.35,-.2])}}body{color:#1c2430}
strong,h1,h2,.kopje{font-weight:600}
.thuis>header{border-bottom:3px solid #1c2430;margin-bottom:14px}.thuis>header h1{font-size:2.5rem;letter-spacing:0}
.thuis h2{font-size:1.2rem;border-bottom:1px solid #1c243088;padding-bottom:4px;margin-bottom:12px}
.knop{border:1.5px solid #1c2430;box-shadow:none;background:#1c2430;color:#fff;font:600 1.2rem var(--letter);padding:.6rem 1.2rem}
.knop.rustig{background:#fbfcfa;color:#1c2430}
.welkom{border:1px solid #1c2430;border-left-width:1px}
.vandaag{background:#fbfcfa;border:1px solid #1c2430;padding:0}.vandaag h2{padding:7px 12px;border-bottom:1px solid #1c2430;margin:0}.vandaag-in{padding:12px;margin:0}.vandaag .knoppen .knop{width:100%;border-width:1px 0 0}
.vandaag strong{font:400 2.3rem/.85 'Pen';color:#1d3fa0;display:block}
.plaat{padding:5px;background:#fff;box-shadow:0 0 0 1px #1c243055}.plaat i{display:none}
.maten,.toon{gap:0;border:1px solid #1c2430;background:#fbfcfa}.maten{grid-template-columns:repeat(5,1fr)}.maten button,.maten button:nth-child(n+4){grid-column:auto;font:400 .9rem/1.15 var(--lees)}.maten b{font:600 1rem/1 var(--letter)}
.maten button,.toon button{background:none;border-right:1px solid #1c243066}.maten button:last-child,.toon button:last-child{border:0}
.maten [aria-pressed=true],.toon [aria-pressed=true]{background:#1c2430;color:#fff}
.naam{font:400 1.6rem/.8 'Pen';color:#1d3fa0;padding-top:7px}.n6 .naam{font-size:1.65rem}
.foto[aria-pressed=true] .plaat{background:#1d3fa0;outline:3px solid #1d3fa0}.foto[aria-pressed=true] .naam,.locaties .foto[aria-pressed=true] .naam{color:#1d3fa0;font-weight:400}
.album>header h1{font-size:1.45rem;padding:0}.tijd{font-weight:600;padding:0}
.strook{border:1px solid #1c2430}.wie strong{font-size:1.25rem}
.gereedschap{background:#fbfcfa;border-top:1px solid #1c2430}.gereedschap button+button{border-left:1px solid #1c243044}.gereedschap button[aria-pressed=true]{color:#fff}
.hintkaart,.paneel{border-top:3px solid #1c2430}.paneel-kop h2{font-weight:600;font-size:1.5rem}
.stralen{display:none}.onthulling{background:#dce6e7 ${korrel([.2,.35,-.2])}!important}
.onthulling .kopje{background:none;border:0;font-size:1.7rem}
.daderfoto{border:8px solid #fff;outline:1px solid #1c243066}
.stempel{background:none;border-width:4px;font-family:var(--letter);font-weight:600;mix-blend-mode:multiply;bottom:2%}
.tekstblok{border-top:3px solid #1c2430}.tekstblok h1{font-size:2.2rem}
blockquote{border:0;border-radius:0;padding:0;background:none;font:400 2.15rem/.9 'Pen';color:#1d3fa0}
.familieknop,.dossiers li{background:#fbfcfa;border:1px solid #1c2430}
`;
// C. Detectivepocket: één vol kleurvlak per scherm, zwart en wit, strakke letter
const C=`${font('Fa','@fontsource-variable/familjen-grotesk','wght')}
:root{--inkt:#111;--blad:#e4412b;--donker:#111;--room:#fff;--geel:#111;--rood:#e4412b;--letter:'Fa';--lees:'Fa'}
html{background:#e4412b}body{color:#fff}
strong,h1,h2,.kopje{font-weight:700;letter-spacing:-.02em}
.thuis>header{align-items:flex-start;padding-top:10px}.thuis>header h1{font-size:3.9rem;line-height:.86;letter-spacing:-.055em;width:4.4em;margin-bottom:14px}
.thuis h2{font-size:1.7rem;letter-spacing:-.035em}
.knop{border:0;box-shadow:none;background:#111;color:#fff;font:700 1.125rem var(--letter);padding:.8rem 1.4rem;border-radius:99px}
.knop.rustig{background:#fff;color:#111}
.welkom{border:0;background:#fff;padding:18px}
.vandaag{background:#1f4fa3;padding:18px 16px;margin-inline:-16px}.vandaag .knop{background:#fff;color:#111}.vandaag strong{font-size:1.35rem}
.plaat{padding:0;background:none}.plaat i{display:none}.locaties .plaat{padding:0}.vandaag .plaat{padding:0;width:120px}
.maten,.toon{gap:6px}.maten button,.toon button{background:#fff;color:#111;border-radius:99px;min-height:48px}.maten [aria-pressed=true],.toon [aria-pressed=true]{background:#111;color:#fff}
.naam{font-weight:700;letter-spacing:-.02em}
.foto[aria-pressed=true] .plaat{background:none;outline:6px solid #fff}.foto[aria-pressed=true] .naam,.locaties .foto[aria-pressed=true] .naam{color:#fff;font-weight:700}
.scherm.album{background:#1f4fa3}.album>header h1{font-size:1.3rem;padding:0}.tijd{padding:0}
.strook{border:0;background:#fff;padding-left:14px}
.gereedschap{background:#111}.gereedschap button[aria-pressed=true]{background:#fff;color:#111}
.hintkaart,.paneel{border:0;background:#f6c945}.paneel-kop h2{font-weight:700;font-size:1.7rem;line-height:1}
.fotos.kies .plaat{border:0}
.stralen{display:none}.onthulling{background:#f6c945!important}
.onthulling .kopje{background:none;border:0;font-size:1.5rem}
.daderfoto{border:0;outline:0;width:100%;margin:0}
.stempel{background:#e4412b;color:#fff;border:0;border-radius:99px;font-family:var(--letter);font-weight:700;padding:.4em .7em}
.tekstblok{border:0;margin:0;background:#e4412b;color:#fff}.tekstblok h1{font-size:3rem;line-height:.9;letter-spacing:-.05em}
blockquote{border:0;border-radius:0;padding:0;background:none;font-size:1.35rem;font-weight:700;line-height:1.2}
.familieknop,.dossiers li{background:#111}
`;
for(const [k,x] of Object.entries({A,B,C}))writeFileSync(`${D}/${k}.css`,x);
