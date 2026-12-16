// Mali Worker ispred statičkih fajlova.
// Sajt se gradi sa adresom https://atom.org.rs, pa linkovi za sliku pri deljenju
// (og:image) pokazuju tamo. Dok sajt radi na drugoj adresi (workers.dev, pregledi),
// ovde se ti linkovi prepisuju na adresu na kojoj je stranica otvorena.
const GLAVNA = 'https://atom.org.rs';

export default {
  async fetch(request, env) {
    const odgovor = await env.ASSETS.fetch(request);
    const tip = odgovor.headers.get('content-type') || '';
    const adresa = new URL(request.url).origin;
    if (!tip.includes('text/html') || adresa === GLAVNA || adresa === 'https://www.atom.org.rs') return odgovor;
    const prepisi = {
      element(el) {
        const c = el.getAttribute('content');
        if (c && c.startsWith(GLAVNA)) el.setAttribute('content', adresa + c.slice(GLAVNA.length));
      },
    };
    return new HTMLRewriter()
      .on('meta[property="og:image"]', prepisi)
      .on('meta[property="og:url"]', prepisi)
      .transform(odgovor);
  },
};
