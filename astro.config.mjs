// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://atom.org.rs',
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'sr', locales: { sr: 'sr-RS', en: 'en' } },
    }),
  ],
});
