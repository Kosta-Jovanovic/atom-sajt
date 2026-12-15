import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Vesti: svaki članak je jedan .md fajl u src/content/vesti/
const vesti = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/vesti' }),
  schema: z.object({
    naslov: z.string(),
    datum: z.coerce.date(),
    kratakOpis: z.string(),
  }),
});

export const collections = { vesti };
