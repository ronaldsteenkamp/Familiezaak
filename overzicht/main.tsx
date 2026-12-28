// Alleen voor de dev-server: alle avatars en voorwerpen, groot en op 40 pixels.
import { createRoot } from 'react-dom/client';
import '@fontsource/alegreya-sans/400.css';
import { DEMOFAMILIE } from '../src/family/demo.ts';
import { VOORWERPEN } from '../src/scenes/voorwerpen.ts';
import { Avatar } from '../src/ui/tekening/Avatar.tsx';
import { VoorwerpTekening } from '../src/ui/tekening/Voorwerpen.tsx';

const Vak = ({ soort, b, h, px }: { soort: string; b: number; h: number; px: number }) => (
  <svg viewBox={`0 0 ${b * 100} ${h * 100}`} width={b * px} height={h * px} style={{ background: '#efe9db' }}>
    <VoorwerpTekening soort={soort} breed={b} hoog={h} />
  </svg>
);
const raster = { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 12, font: '13px "Alegreya Sans"' } as const;
createRoot(document.getElementById('root')!).render(
  <main style={{ width: 1100, padding: 16 }}>
    <div style={raster}>
      {[...DEMOFAMILIE.leden, ...DEMOFAMILIE.gasten].map((l) => (
        <div key={l.id}>
          <div style={{ width: 138 }}><Avatar u={l.uiterlijk} /></div>
          <div style={{ display: 'flex', gap: 3, alignItems: 'end', marginTop: 3 }}>
            {(['verdacht', 'betrapt', 'slachtoffer'] as const).map((s) => <div key={s} style={{ width: 42 }}><Avatar u={l.uiterlijk} stand={s} dichtbij /></div>)}
            <div style={{ width: 22 }}><Avatar u={l.uiterlijk} klein /></div>
          </div>
          {l.naam}
        </div>
      ))}
    </div>
    <hr />
    <div style={raster}>
      {Object.entries(VOORWERPEN).map(([id, v]) => {
        const twee = (v.maten as readonly number[]).includes(2);
        const [b, h] = !twee ? [1, 1] : ['bed', 'logeermatras', 'luchtbed', 'slaapzak'].includes(id) ? [1, 2] : [2, 1];
        return (
          <div key={id}>
            {v.naam}
            <div style={{ display: 'flex', gap: 4, alignItems: 'end' }}>
              <Vak soort={id} b={b} h={h} px={twee ? 44 : 78} />
              {!twee && <Vak soort={id} b={b} h={h} px={40} />}
              {twee && <Vak soort={id} b={h} h={b} px={34} />}
            </div>
          </div>
        );
      })}
    </div>
  </main>,
);
