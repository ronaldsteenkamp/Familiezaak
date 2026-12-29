import { expect, it } from 'vitest';
import { wangplek } from '../src/ui/tekening/opsmuk.tsx';

const vak = (half: number) => [[50 - half, 30], [50 + half, 30], [50 + half, 80], [50 - half, 80]] as const;
it('schuift een pleister op een smal hoofd naar binnen en laat hem op een breed hoofd staan', () => {
  expect(wangplek('pleister', vak(30))).toBeUndefined();
  expect(wangplek('pleister', vak(16))).toBe('translate(-6.0 0)');
  expect(wangplek('sterren', vak(16))).toMatch(/scale\(0\.690 1\)/);
  expect(wangplek('ooglapje', vak(16))).toBeUndefined();
});
