import type { Niveau } from '../engine/model.ts';

/** Hierin kies je een zaak. Kleinere borden bestaan alleen nog voor zaken van vroeger. */
export const MATEN = [7, 8, 10] as const;
export const KLEINSTE = 7;

/** Welk niveau bij welke bordgrootte hoort. */
export const NIVEAU_VAN: Record<number, Niveau> = { 5: 'makkelijk', 6: 'normaal', 7: 'moeilijk', 8: 'moeilijk', 10: 'normaal' };
