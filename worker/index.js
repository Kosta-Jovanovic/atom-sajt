// Mali Worker ispred statičkih fajlova.
//
// 1. Sajt se gradi sa adresom https://atom.org.rs, pa linkovi za sliku pri deljenju
//    (og:image) pokazuju tamo. Dok sajt radi na drugoj adresi (workers.dev, pregledi),
//    ovde se ti linkovi prepisuju na adresu na kojoj je stranica otvorena.
//
// 2. Otvoreni poziv za operativni tim objavljuje se tek od datuma "objavaOd" iz
//    src/data/operativni-tim/podesavanja.json. Do tada Worker sklanja traku, stavku
//    u meniju, sekciju na Početnoj i link u podnožju (sve što ima atribut data-poziv),
//    a stranica poziva vraća 404. Kad datum prođe, sve se pojavi samo, bez novog builda.
import podesavanja from '../src/data/operativni-tim/podesavanja.json';

const GLAVNA = 'https://atom.org.rs';
const STRANICA_POZIVA = /^\/(en\/)?pridruzi-se(\/|$)/;

function pozivSakriven() {
  if (!podesavanja.objavaOd) return false;
  const od = Date.parse(podesavanja.objavaOd);
  return Number.isFinite(od) && Date.now() < od;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const sakriven = pozivSakriven();

    // Pre objave: stranica poziva ne postoji
    if (sakriven && STRANICA_POZIVA.test(url.pathname)) {
      const nema = await env.ASSETS.fetch(new Request(new URL('/__nema-stranice__/', url), request));
      const zaglavlja = new Headers(nema.headers);
      zaglavlja.set('X-Robots-Tag', 'noindex');
      zaglavlja.set('Cache-Control', 'no-store');
      return new Response(nema.body, { status: 404, headers: zaglavlja });
    }

    const odgovor = await env.ASSETS.fetch(request);
    const tip = odgovor.headers.get('content-type') || '';

    // Pre objave: ni mapa sajta ne navodi stranicu poziva
    if (sakriven && /sitemap.*\.xml$/.test(url.pathname) && tip.includes('xml')) {
      const xml = await odgovor.text();
      const ocisceno = xml.replace(/<url>(?:(?!<\/url>).)*pridruzi-se(?:(?!<\/url>).)*<\/url>/gs, '');
      return new Response(ocisceno, { status: odgovor.status, headers: odgovor.headers });
    }

    if (!tip.includes('text/html')) return odgovor;

    const naGlavnoj = url.origin === GLAVNA || url.origin === 'https://www.atom.org.rs';
    if (naGlavnoj && !sakriven) return odgovor;

    let rewriter = new HTMLRewriter();

    if (!naGlavnoj) {
      const prepisi = {
        element(el) {
          const c = el.getAttribute('content');
          if (c && c.startsWith(GLAVNA)) el.setAttribute('content', url.origin + c.slice(GLAVNA.length));
        },
      };
      rewriter = rewriter.on('meta[property="og:image"]', prepisi).on('meta[property="og:url"]', prepisi);
    }

    if (sakriven) {
      rewriter = rewriter
        .on('[data-poziv]', { element(el) { el.remove(); } })
        .on('header[data-header]', {
          element(el) {
            const klase = (el.getAttribute('class') || '').split(/\s+/).filter((k) => k && k !== 'sa-trakom');
            el.setAttribute('class', klase.join(' '));
          },
        });
    }

    const izmenjen = rewriter.transform(odgovor);
    if (!sakriven) return izmenjen;
    // Stranice sa sakrivenim pozivom se ne keširaju, da bi se poziv pojavio čim dođe datum
    const zaglavlja = new Headers(izmenjen.headers);
    zaglavlja.set('Cache-Control', 'no-cache');
    return new Response(izmenjen.body, { status: izmenjen.status, headers: zaglavlja });
  },
};
