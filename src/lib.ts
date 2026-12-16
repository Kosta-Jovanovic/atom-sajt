import { getCollection } from 'astro:content';
import type { Jezik } from './i18n';

export async function vestiNaJeziku(jezik: Jezik) {
  const sve = await getCollection('vesti', (v) => v.id.startsWith(`${jezik}/`));
  return sve
    .map((v) => ({ ...v, slug: v.id.slice(jezik.length + 1) }))
    .sort((a, b) => b.data.datum.valueOf() - a.data.datum.valueOf());
}

export async function projektiNaJeziku(jezik: Jezik, vrsta?: 'projekat' | 'radionica') {
  const svi = await getCollection(
    'projekti',
    (p) => p.id.startsWith(`${jezik}/`) && (!vrsta || p.data.vrsta === vrsta),
  );
  return svi
    .map((p) => ({ ...p, slug: p.id.slice(jezik.length + 1) }))
    .sort((a, b) => a.data.redosled - b.data.redosled);
}
