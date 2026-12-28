import { registerSW } from 'virtual:pwa-register';

let klaar = false;
let registratie: ServiceWorkerRegistration | undefined;
const inAlbum = () => location.hash.length <= 2;
const nu = registerSW({
  onRegisteredSW: (_, r) => { registratie = r; },
  onNeedRefresh: () => { klaar = true; if (inAlbum()) void nu(true); },
});
/** Zet een nieuwe versie van de app alleen aan in het album, nooit midden in een zaak. */
export function werkBijAlsHetKan() {
  if (klaar) void nu(true);
  else void registratie?.update().catch(() => undefined);
}
