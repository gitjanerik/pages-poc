// Henter HTML, stilark, topp-/bunntekst, marger og Paged.js-fasit for hvert eksempel fra ark.html.
// Bruk: node verktoy/hent-fasit.js [url] [ut-mappe]   (krever: npm i playwright)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const url = process.argv[2] || 'https://gitjanerik.github.io/pages-poc/ark.html';
const ut = process.argv[3] || 'fasit';

(async () => {
  fs.mkdirSync(ut, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1000 } });
  await p.goto(url);
  const klar = async () => {
    await p.waitForTimeout(1200);
    await p.waitForFunction(() => document.getElementById('st').textContent === 'Klar', null, { timeout: 120000 });
  };
  // enkleste oppsett først: ingen egen forside, like marger på alle sider
  await p.evaluate(() => document.querySelector('details').open = true);
  for (const id of ['first1', 'mirror']) await p.uncheck('#' + id);
  await klar();
  for (const navn of await p.evaluate(() => Object.keys(DOCS))) {
    await p.selectOption('#doc', navn); await klar(); await klar();
    const d = await p.evaluate(() => {
      const sider = [...act.contentDocument.querySelectorAll('.pagedjs_page')].map((pg, i) => {
        const m = pg.querySelector('main').cloneNode(true);
        // gjentatt tabellhode er ikke en del av teksten
        m.querySelectorAll('[data-rep]').forEach(x => x.remove());
        const t = m.textContent.replace(/\s+/g, ' ').trim();
        return { side: i + 1, start: t.slice(0, 40), slutt: t.slice(-40) };
      });
      const mm = id => v(id);
      return {
        fonter: fam(), fontUrl: fam().map(fontUrl),
        css: contentCss('body'),
        html: cleanHtml(),
        topptekst: band('h'), bunntekst: band('f'),
        mm: { topp: mm('mt'), topptekst: mm('hh'), luftUnder: mm('hg'), bunn: mm('mb'), bunntekst: mm('fh'), luftOver: mm('fg'), venstre: mm('ml'), hoyre: mm('mr') },
        tekstbreddeMm: 210 - mm('ml') - mm('mr'),
        enkerHorunger: mm('wo'),
        antallSider: sider.length, sider
      };
    });
    const fil = navn.replace(/ \(.*/, '').toLowerCase().replace(/[^a-z0-9æøå]+/g, '-');
    fs.writeFileSync(path.join(ut, fil + '.json'), JSON.stringify({ navn, ...d }, null, 2));
    console.log(fil, d.antallSider, 'sider');
  }
  await b.close();
})();
