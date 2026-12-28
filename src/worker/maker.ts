import reserves from '../data/reserve.json';
import type { Opdracht } from '../engine/generate.ts';
import type { Zaak } from '../engine/model.ts';
import { zaakOfReserve } from '../engine/reserve.ts';

self.onmessage = (e: MessageEvent<Opdracht>) => self.postMessage(zaakOfReserve(e.data, reserves as unknown as Zaak[]));
