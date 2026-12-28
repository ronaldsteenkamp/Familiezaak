import jsQR from 'jsqr';
import { expect, it } from 'vitest';
import { maakCode } from '../src/family/pakket.ts';
import { qrPad } from '../src/ui/Qr.tsx';

it('de QR-code is te scannen en bevat de hele link', () => {
  const link = `https://familiezaak.een-lang-voorbeeld.workers.dev/#/mee/${maakCode()}`;
  const { d, maat } = qrPad(link);
  const zoom = 4;
  const zijde = maat * zoom;
  const beeld = new Uint8ClampedArray(zijde * zijde * 4).fill(255);
  for (const [, k, r] of d.matchAll(/M(\d+) (\d+)h/g))
    for (let y = 0; y < zoom; y++) for (let x = 0; x < zoom; x++) beeld.fill(0, ((Number(r) * zoom + y) * zijde + Number(k) * zoom + x) * 4, ((Number(r) * zoom + y) * zijde + Number(k) * zoom + x) * 4 + 3);
  expect(jsQR(beeld, zijde, zijde)?.data).toBe(link);
});
