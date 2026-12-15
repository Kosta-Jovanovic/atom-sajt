import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Vesti: src/content/vesti/sr/*.md (srpski) i src/content/vesti/en/*.md (engleski).
// Isti naziv fajla u oba foldera = ista vest na dva jezika.
const vesti = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/vesti' }),
  schema: z.object({
    naslov: z.string(),
    datum: z.coerce.date(),
    kratakOpis: z.string(),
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

export const collections = { vesti, pravno };
