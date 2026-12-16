import { getCollection } from 'astro:content';
import type { Jezik } from './i18n';

export async function sveObjaveNaJeziku(jezik: Jezik) {
  const sve = await getCollection('vesti');
  const naJeziku = sve
    .filter((v) => v.id.startsWith(`${jezik}/`))
    .map((v) => ({ ...v, slug: v.id.slice(jezik.length + 1), naSrpskom: false }));
  // Vesti koje jos nemaju prevod prikazuju se na srpskom.
  const imaPrevod = new Set(naJeziku.map((v) => v.slug));
  const rezerva =
    jezik === 'sr'
      ? []
      : sve
          .filter((v) => v.id.startsWith('sr/') && !imaPrevod.has(v.id.slice(3)))
          .map((v) => ({ ...v, slug: v.id.slice(3), naSrpskom: true }));
  return [...naJeziku, ...rezerva].sort((a, b) => b.data.datum.valueOf() - a.data.datum.valueOf());
}

export async function vestiNaJeziku(jezik: Jezik) {
  return (await sveObjaveNaJeziku(jezik)).filter((v) => v.data.kategorija === 'vest');
}

export async function tutorijaliNaJeziku(jezik: Jezik, serija?: string) {
  return (await sveObjaveNaJeziku(jezik))
    .filter((v) => v.data.kategorija === 'tutorijal' && (!serija || v.data.serija === serija))
    .sort((a, b) => a.data.redosled - b.data.redosled);
}

export async function serijeNaJeziku(jezik: Jezik) {
  const sve = await getCollection('serije', (s) => s.id.startsWith(`${jezik}/`));
  const tutorijali = await tutorijaliNaJeziku(jezik);
  return sve
    .map((s) => {
      const slug = s.id.slice(jezik.length + 1);
      return { ...s, slug, tutorijali: tutorijali.filter((t) => t.data.serija === slug) };
    })
    .sort((a, b) => a.data.redosled - b.data.redosled);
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
