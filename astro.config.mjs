// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://atom.org.rs',
  // /pridruzi-se/ za sada vodi pravo na poziv za operativni tim
  redirects: {
    '/pridruzi-se': '/pridruzi-se/operativni-tim/',
    '/en/pridruzi-se': '/en/pridruzi-se/operativni-tim/',
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'sr', locales: { sr: 'sr-RS', en: 'en' } },
    }),
  ],
});
