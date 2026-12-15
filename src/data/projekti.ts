// Radionice i predavanja: dodajte novu stavku na vrh liste.
import paznja from '../assets/paznja.jpg';
import cacak from '../assets/cacak-meteo.jpg';
import mark from '../assets/mark.png';

export const radionice = [
  {
    naslov: 'Pažnja na putu!',
    meta: 'Novi Sad · decembar 2025 · sa Aktiv NS',
    opis: 'Napravili smo reakcionu tablu i uređaj za jačinu sirena, da deca iskuse stvarne rizike u saobraćaju.',
    slika: paznja,
    alt: 'Učesnici radionice Pažnja na putu',
    tamna: false,
  },
  {
    naslov: 'Meteo stanica',
    meta: 'Čačak · decembar 2025',
    opis: 'Srednjoškolci iz Čačka napravili su funkcionalnu meteo stanicu: od senzora i elektronike do programiranja i testiranja.',
    slika: cacak,
    alt: 'Radionica meteo stanice u Čačku',
    tamna: false,
  },
  {
    naslov: 'Zakorači u ATOM',
    meta: 'OPENS, Novi Sad · 6. jul 2025.',
    opis: 'Prva ATOM radionica: eksperimenti, astro-inženjerstvo i predavanje „Srbi u svemiru“.',
    slika: mark,
    alt: '',
    tamna: true,
  },
];
