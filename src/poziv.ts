// Otvoreni poziv za operativni tim: sve vrednosti dolaze iz src/data/operativni-tim/
import podesavanja from './data/operativni-tim/podesavanja.json';
import sr from './data/operativni-tim/sr.json';
import en from './data/operativni-tim/en.json';
import { formatDatum, putanja, type Jezik } from './i18n';

export const pozivOtvoren = podesavanja.otvoren;
export const stranicaPoziva = (jezik: Jezik) => putanja(jezik, '/pridruzi-se/operativni-tim/');

export function poziv(jezik: Jezik) {
  const tx = jezik === 'sr' ? sr : en;
  const imaFormular = podesavanja.formular.trim() !== '';
  const naslovMejla = jezik === 'sr' ? 'Prijava za operativni tim' : 'Operations team application';
  const prijava = imaFormular
    ? podesavanja.formular.trim()
    : `mailto:${podesavanja.rezervniKontakt}?subject=${encodeURIComponent(naslovMejla)}`;
  const rok = podesavanja.rok ? formatDatum(new Date(podesavanja.rok), jezik) : null;
  return { tx, otvoren: podesavanja.otvoren, prijava, imaFormular, rok, kontakt: podesavanja.rezervniKontakt };
}
