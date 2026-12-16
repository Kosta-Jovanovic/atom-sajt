// English texts. Keys must match sr.ts.
import type sr from './sr';

const en: typeof sr = {
  htmlLang: 'en',
  ogLocale: 'en_GB',
  naziv: 'Academy for Technological Education and Multidisciplinary Development',
  opis: 'ATOM is a Novi Sad based association that helps young people explore, build and apply science and technology through workshops, projects, competitions and mentoring.',
  meni: { pocetna: 'Home', oNama: 'About us', projekti: 'Workshops & projects', vesti: 'News', kontakt: 'Contact' },
  ui: {
    preskoci: 'Skip to content',
    tema: 'Toggle theme (dark/light)',
    jezik: 'Srpski',
    jezikAria: 'Prebaci na srpski',
    otvoriMeni: 'Open menu',
    zatvoriMeni: 'Close menu',
    sveVesti: 'All news',
    sveRadionice: 'All workshops & projects',
    nazadNaVesti: 'News',
    nijePronadjeno: 'This page does not exist',
    nijePronadjenoOpis: 'It may have been moved.',
    naPocetnu: 'Back to the home page',
  },
  hero: {
    nadnaslov: 'STEM club · Novi Sad',
    naslov: ['Explore.', 'Learn.', 'Create.'],
    tekst: 'ATOM brings together young people who don’t memorise science and technology, but explore, build and apply it: through workshops, projects, competitions and mentoring, from Novi Sad to all of Serbia.',
    dugme1: 'See our projects',
    dugme2: 'Meet ATOM',
    slikaAlt: 'Participants and organisers at the PROTON 2026 final',
    slikaOpis: 'PROTON 2026 final · OPENS Youth Centre, Novi Sad',
  },
  brojke: [
    { broj: '2,500+', tekst: 'young people reached through workshops, competition and podcast' },
    { broj: 'PROTON', tekst: 'competition supported by the Ministry of Tourism and Youth' },
    { broj: 'ATOMCast', tekst: 'podcast supported by the City of Novi Sad' },
    { broj: '2025', tekst: 'founded in Novi Sad on 6 June' },
  ],
  projekti: {
    nadnaslov: 'Flagship projects',
    naslov: 'Programmes that give young people space, mentors and an audience',
    proton: {
      naslov: 'PROTON 2026',
      tekst: 'A programme for teams aged 15 to 25 who solve real problems in their communities. Mentoring, a final with 6 teams at the OPENS Youth Centre and RSD 50,000 to bring the winning idea to life.',
      podrska: 'Supported by the Ministry of Tourism and Youth',
      slikaAlt: 'A team presents its project on Fruška Gora biodiversity at PROTON 2026, OPENS',
    },
    atomcast: {
      naslov: 'ATOMCast',
      tekst: 'An educational podcast about young talent in science and technology. Season one: Crni Stršljeni, Teslino jaje, EcoCouture, ASSER, EESTEC and more. On YouTube and Spotify.',
      podrska: 'Supported by the City of Novi Sad Youth Office',
      slikaAlt: 'The first ATOMCast episode with the Crni Stršljeni team',
      link: 'ATOMCast on Instagram',
    },
  },
  radionice: {
    naslov: 'Workshops & talks',
    stavke: [
      { naslov: 'Eyes on the road!', meta: 'Novi Sad · December 2025 · with Aktiv NS', opis: 'We built a reaction board and a siren loudness device so children could experience real traffic risks.', alt: 'Participants of the Eyes on the road workshop' },
      { naslov: 'Weather station', meta: 'Čačak · December 2025', opis: 'High school students from Čačak built a working weather station: from sensors and electronics to programming and testing.', alt: 'Weather station workshop in Čačak' },
      { naslov: 'Step into ATOM', meta: 'OPENS, Novi Sad · 6 July 2025', opis: 'The first ATOM workshop: experiments, astro-engineering and the talk “Serbs in Space”.', alt: '' },
    ],
  },
  oNama: {
    nadnaslov: 'About us',
    naslov: 'Knowledge that shapes the future',
    uvod: 'The Academy for Technological Education and Multidisciplinary Development – ATOM is an association from Novi Sad, founded on 6 June 2025.',
    misijaNaslov: 'Mission',
    misija: 'ATOM helps young people engage with science, technology, engineering and maths not by memorising, but by exploring, building and applying them. Through workshops, projects, competitions and mentoring, we connect curious young people with experts, tools and opportunities to turn their ideas into real solutions.',
    vizijaNaslov: 'Vision',
    vizija: 'A Serbia where every curious young person, wherever they are from, has the place, the people and the tools to go from an idea to a project, and a community of researchers who pass that knowledge on.',
    staRadimoNaslov: 'What we do',
    staRadimo: 'We run workshops and talks, organise PROTON, a competition for youth teams solving problems in their communities, and record ATOMCast, a podcast about young talent in science and technology. Everything we do starts with the same question: how can curious young people get from an idea to something that works?',
    vise: 'More about ATOM',
  },
  partneri: {
    naslov: 'Partners and supporters',
    lista: ['Ministry of Tourism and Youth', 'City of Novi Sad · Youth Office', 'OPENS Youth Centre', 'Aktiv NS', 'Čačak Cultural Centre'],
  },
  stranicaProjekti: {
    naslov: 'From idea to project',
    uvod: 'Competitions, a podcast, workshops and talks where young people learn by building.',
  },
  stranicaVesti: { naslov: 'What’s new at ATOM' },
  kontakt: {
    naslov: 'Get in touch',
    uvod: 'For partnerships, workshops in your school or city, media and any other questions.',
    imejl: 'Email',
    telefon: 'Phone',
    sediste: 'Based in',
    grad: 'Novi Sad, Serbia',
  },
  poziv: {
    naslov: 'Have an idea, a school or a project for us?',
    tekst: 'Workshops, partnerships, mentoring or support: get in touch and let’s build something together.',
    dugme: 'Contact us',
  },
  slogan: 'Explore. Learn. Create.',
  pravno: { privatnost: 'Privacy policy', uslovi: 'Terms of use', azurirano: 'Last updated' },
  podnozje: {
    kontakt: 'Contact',
    pratite: 'Follow us',
    atomcastIg: 'ATOMCast on Instagram',
  },
};

export default en;
