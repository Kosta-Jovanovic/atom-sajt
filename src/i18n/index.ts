import sr from './sr';
import en from './en';

export const jezici = ['sr', 'en'] as const;
export type Jezik = (typeof jezici)[number];

const recnici = { sr, en };

export function t(jezik: Jezik) {
  return recnici[jezik];
}

// Putanje su iste na oba jezika; engleska verzija ima prefiks /en
export function putanja(jezik: Jezik, p: string) {
  return jezik === 'sr' ? p : `/en${p}`;
}

// Za datu putanju vraća istu stranicu na drugom jeziku
export function drugiJezik(trenutna: string, jezik: Jezik): string {
  // 404 strana nema engleski par: prekidač jezika vodi na početnu
  if (/^\/(en\/)?404\/?$/.test(trenutna)) return jezik === 'en' ? '/en/' : '/';
  const bez = trenutna.replace(/^\/en(?=\/|$)/, '') || '/';
  if (jezik === 'sr') return bez;
  return `/en${bez === '/' ? '/' : bez}`;
}

export function formatDatum(d: Date, jezik: Jezik) {
  return new Intl.DateTimeFormat(jezik === 'sr' ? 'sr-Latn-RS' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}
