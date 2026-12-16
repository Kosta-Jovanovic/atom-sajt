import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Vesti: src/content/vesti/sr/*.md (srpski) i src/content/vesti/en/*.md (engleski).
// Isti naziv fajla u oba foldera = ista vest na dva jezika.
// slika (nije obavezna): putanja do slike u src/assets, npr. ../../../assets/vest.jpg
// kategorija: tutorijal → fajl ide i dalje ovde, ali se prikazuje na stranici Tutorijali
const vesti = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/vesti' }),
  schema: ({ image }) =>
    z.object({
      naslov: z.string(),
      datum: z.coerce.date(),
      kratakOpis: z.string(),
      slika: image().optional(),
      slikaAlt: z.string().default(''),
      // 'tutorijal' = vodič (prikazuje se na /tutorijali/, ne među vestima)
      kategorija: z.enum(['vest', 'tutorijal']).default('vest'),
      serija: z.string().optional(), // tutorijal: naziv fajla serije iz src/content/serije
      redosled: z.number().default(100), // redosled tutorijala u seriji
    }),
});

// Projekti: src/content/projekti/sr/*.md i src/content/projekti/en/*.md
// Svaki fajl = jedna stranica /radionice-i-projekti/<naziv-fajla>/
// vrsta: 'projekat' (veliki projekti, npr. PROTON) ili 'radionica' (radionice i predavanja)
const projekti = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projekti' }),
  schema: ({ image }) =>
    z.object({
      naslov: z.string(),
      uvod: z.string(),
      vrsta: z.enum(['projekat', 'radionica']).default('projekat'),
      meta: z.string().optional(), // kratka linija za listu, npr. "Čačak · decembar 2025"
      redosled: z.number().default(10),
      slika: image().optional(),
      slikaAlt: z.string().default(''),
      kolaz: z.boolean().default(false), // ATOMCast: kolaž umesto jedne slike
      logo: image().optional(),
      cinjenice: z.array(z.object({ naziv: z.string(), vrednost: z.string() })).default([]),
      linkovi: z.array(z.object({ tekst: z.string(), href: z.string() })).default([]),
      galerija: z.array(z.object({ slika: image(), alt: z.string() })).default([]),
    }),
});

// Pravne stranice: src/content/pravno/sr/*.md i src/content/pravno/en/*.md
const pravno = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pravno' }),
  schema: z.object({
    naslov: z.string(),
    azurirano: z.coerce.date(),
  }),
});

// Duži tekstovi stranica (npr. O nama): src/content/stranice/sr|en/*.md
const stranice = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/stranice' }),
  schema: z.object({ naslov: z.string(), uvod: z.string() }),
});

// Serije tutorijala (projekti koji se grade kroz tutorijale): src/content/serije/sr|en/*.md
// Tutorijal pripada seriji preko polja `serija: <naziv-fajla>`
const serije = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/serije' }),
  schema: ({ image }) =>
    z.object({
      naslov: z.string(),
      uvod: z.string(),
      meta: z.string().default(''),
      slika: image().optional(),
      slikaAlt: z.string().default(''),
      redosled: z.number().default(10),
    }),
});

export const collections = { vesti, projekti, pravno, stranice, serije };
