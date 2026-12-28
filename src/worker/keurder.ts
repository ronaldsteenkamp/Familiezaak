import type { Kaart } from '../engine/model.ts';
import { keur } from '../scenes/keuring.ts';

/** Meldt tussendoor hoe ver het is. Na 20 seconden volstaat wat er dan is. */
self.onmessage = (e: MessageEvent<Kaart>) => {
  const begin = performance.now();
  self.postMessage({ klaar: keur(e.data, (gedaan) => { self.postMessage({ gedaan }); return performance.now() - begin < 20_000; }) });
};
