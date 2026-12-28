import qrcode from 'qrcode-generator';

/** QR-code als één zwart pad op wit, met de rand die een camera nodig heeft. */
export function qrPad(tekst: string) {
  const q = qrcode(0, 'M');
  q.addData(tekst);
  q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) d += `M${k + 4} ${r + 4}h1v1h-1z`;
  return { d, maat: n + 8 };
}
export function Qr({ tekst, naam }: { tekst: string; naam: string }) {
  const { d, maat } = qrPad(tekst);
  return <svg className="qr" viewBox={`0 0 ${maat} ${maat}`} role="img" aria-label={naam} shapeRendering="crispEdges"><path fill="#fff" d={`M0 0h${maat}v${maat}H0z`} /><path d={d} /></svg>;
}
