const LOREM = [
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
  'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
  'Sed posuere consectetur est at lobortis. Aenean eu leo quam. Pellentesque ornare sem lacinia quam venenatis vestibulum. Cras mattis consectetur purus sit amet fermentum. Integer posuere erat a ante venenatis dapibus posuere velit aliquet.',
  'Curabitur pretium tincidunt lacus. Nulla gravida orci a odio. Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris. Integer in mauris eu nibh euismod gravida.'
];
const IMG = `<img alt="Testbilde" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='500' height='180'><rect width='100%' height='100%' fill='%23ddd'/><text x='50%' y='50%' text-anchor='middle'>Testbilde</text></svg>">`;
const para = n => Array.from({ length: n }, (_, i) => `<p>${LOREM[i % LOREM.length]}</p>`).join('\n');

const bilde = (h, farge, tekst) => `<img alt="${tekst}" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='${h}'><rect width='100%' height='100%' fill='%23${farge}'/><text x='50%' y='50%' text-anchor='middle' font-family='sans-serif' font-size='22'>${tekst}</text></svg>">`;
const rutenett = 'border:1px solid #999;padding:1mm 2mm';
const tabell = (rader, tittel) => `<table class="f3" style="width:100%;border-collapse:collapse;font-size:9pt">
<thead><tr><th style="${rutenett};text-align:left;background:#eef">Nr</th><th style="${rutenett};text-align:left;background:#eef">${tittel}</th><th style="${rutenett};text-align:left;background:#eef">Ansvarlig</th><th style="${rutenett};text-align:right;background:#eef">Beløp</th></tr></thead>
<tbody>${Array.from({ length: rader }, (_, i) => `<tr><td style="${rutenett}">${i + 1}</td><td style="${rutenett}">${i % 5 === 0 ? 'Post med en lengre beskrivelse som går over flere linjer i cellen, slik at radene får ulik høyde' : 'Post ' + (i + 1)}</td><td style="${rutenett}">${['Kari', 'Ola', 'Nora', 'Per'][i % 4]}</td><td style="${rutenett};text-align:right">${((i + 1) * 1250).toLocaleString('nb-NO')},00</td></tr>`).join('')}</tbody></table>`;

// Hvert eksempel har egne webfonter: [navn, reserve]. «alt» brukes av elementer med klassen f3
const SANS = 'sans-serif', SERIF = 'serif';
const DOCS = {
  'Avtale (standard, 3 sider)': { om: 'vanlig tekst, en blokk i to spalter og overskrifter som holdes sammen med avsnittet etter.', fonts: { body: ['Inter', SANS], head: ['Lora', SERIF] }, html: () => `<h1>Avtale og rapport 2026</h1>
${para(2)}
<div style="column-count:2;column-gap:8mm;text-align:justify;">
<h3 style="column-span:all">Seksjon i to spalter</h3>
${para(4)}
</div>
<h2>Kapittel 2</h2>
${para(6)}
<h2>Kapittel 3</h2>
${para(5)}` },
  'Ren tekst (6 sider)': { om: 'lang løpende tekst over mange sider. Det tester at linjene brytes likt i editor og kontroll, og at enker og horunger unngås.', fonts: { body: ['Source Serif 4', SERIF], head: ['Montserrat', SANS], alt: ['EB Garamond', SERIF] }, html: () => `<h1>Årsberetning</h1>` + Array.from({ length: 7 }, (_, k) => `<h2>Kapittel ${k + 1}</h2>${para(3)}<blockquote class="f3" style="font-size:13pt;font-style:italic">Sitat satt i EB Garamond kursiv. ${LOREM[k % 4].slice(0, 120)}</blockquote>${para(4 + k % 3)}`).join('') },
  'Spalter (4 sider)': { om: 'spalteblokker som går over sideskift. Første spalte fylles før den neste, og blokken fortsetter på neste side.', fonts: { body: ['Merriweather', SERIF], head: ['Open Sans', SANS], alt: ['Playfair Display', SERIF] }, html: () => `<h1>Nyhetsbrev</h1><p class="f3" style="font-size:14pt">Ingress satt i Playfair Display. ${LOREM[0].slice(0, 130)}</p>` + Array.from({ length: 4 }, (_, k) => `<h2>Tema ${k + 1}</h2><div style="column-count:2;column-gap:8mm;text-align:justify;">${para(8)}</div>${para(1)}`).join('') },
  'Lange tabeller (6 sider)': { om: 'tabeller som går over flere sider, med tabellhodet gjentatt på hver side og rader som ikke deles.', fonts: { body: ['Lora', SERIF], head: ['Work Sans', SANS], alt: ['IBM Plex Sans', SANS] }, html: () => `<h1>Budsjett</h1>${para(1)}${tabell(70, 'Budsjettpost (IBM Plex Sans)')}${para(2)}<h2>Vedlegg</h2>${tabell(45, 'Tiltak (IBM Plex Sans)')}${para(1)}` },
  'Tabell som layout (4 sider)': { om: 'en tabell brukt til sideoppsett. Her er Paged.js minst pålitelig, så celler som går over et sideskift bør unngås.', fonts: { body: ['Roboto', SANS], head: ['Playfair Display', SERIF] }, html: () => `<table style="width:100%;border-collapse:collapse"><tbody>
<tr><td style="vertical-align:top;width:60%"><h1 style="margin:0">Tilbud</h1><p>Tilbud nr. 2026-0142</p></td><td style="vertical-align:top;text-align:right"><p><strong>Kunde AS</strong><br>Storgata 1<br>0155 Oslo</p></td></tr>
<tr><td colspan="2">${para(3)}</td></tr>
<tr><td style="vertical-align:top;padding-right:4mm">${para(2)}</td><td style="vertical-align:top">${para(2)}</td></tr>
<tr><td colspan="2"><h2>Vilkår</h2>${para(12)}</td></tr>
<tr><td style="vertical-align:top"><p>Sted og dato</p><p>______________________</p></td><td style="vertical-align:top"><p>Underskrift</p><p>______________________</p></td></tr>
</tbody></table>` },
  'Lister og tellere (5 sider)': { om: 'nummererte lister, underlister og CSS-tellere som skal telle riktig videre etter et sideskift.', fonts: { body: ['PT Serif', SERIF], head: ['Lato', SANS] }, html: () => `<style>body{counter-reset:kap} .tell h2{counter-increment:kap;counter-reset:pkt} .tell h2::before{content:counter(kap) ". "} .tell > p:not(.fonter){counter-increment:pkt} .tell > p:not(.fonter)::before{content:counter(kap) "." counter(pkt) " ";font-weight:700}</style>
<div class="tell"><h1>Vedtekter</h1>` + Array.from({ length: 5 }, (_, k) => `<h2>Kapittel</h2>${para(3)}<ol>${Array.from({ length: 7 }, (_, i) => `<li>Punkt med litt tekst. ${LOREM[i % 4].slice(0, 110)}${i % 3 === 1 ? '<ol type="a"><li>Underpunkt med tekst som går over mer enn én linje for å teste brudd inne i underlister.</li><li>Underpunkt</li></ol>' : ''}</li>`).join('')}</ol>`).join('') + `</div>` },
  'Bilder (5 sider)': { om: 'bilder som flyttes hele til neste side i stedet for å klippes nederst på siden.', fonts: { body: ['Open Sans', SANS], head: ['Merriweather', SERIF], alt: ['EB Garamond', SERIF] }, html: () => { const b = (h, f, t) => `${bilde(h, f, t)}<p class="f3" style="font-style:italic;margin-top:1mm">Bildetekst i EB Garamond kursiv: ${t.toLowerCase()}.</p>`; return `<h1>Befaringsrapport</h1>${para(3)}${b(300, 'cfe2f3', 'Bilde 1 (300 px)')}${para(3)}${b(420, 'd9ead3', 'Bilde 2 (420 px)')}${para(2)}<p>${bilde(260, 'fce5cd', 'Bilde 3 i et avsnitt')}</p>${para(4)}${b(520, 'ead1dc', 'Bilde 4 (520 px)')}${para(3)}${b(360, 'fff2cc', 'Bilde 5 (360 px)')}${para(2)}`; } }
};
// Alle eksemplene etter hverandre, hvert på ny side: et langt dokument med alt innholdet på én gang
const DELER = Object.values(DOCS);
DOCS['Alt samlet (28 sider)'] = { om: 'alle de sju eksemplene i ett dokument, for å se hvordan et langt dokument oppfører seg.', fonts: { body: ['Source Serif 4', SERIF], head: ['Montserrat', SANS], alt: ['IBM Plex Sans', SANS] }, html: () => DELER.map(d => `<section class="del">${d.html()}</section>`).join('') };
document.getElementById('doc').innerHTML = Object.keys(DOCS).map(k => `<option>${k}</option>`).join('');

let F = {};
const fam = () => [...new Set(['Inter', ...Object.values(F).map(f => f[0])])];
// Inter hentes uten kursiv, slik topp- og bunntekst alltid har gjort
const fontUrl = f => `https://fonts.googleapis.com/css2?family=${f.replace(/ /g, '+')}:${f === 'Inter' ? 'wght@400;600;700' : 'ital,wght@0,400;0,700;1,400;1,700'}&display=swap`;
const fontFaces = () => fam().flatMap(f => ['400', '700', 'italic 400'].map(w => `${w} 10.5pt "${f}"`));
// Stilarket må være inne før fontene kan lastes; et som feiler eller henger skal ikke stoppe siden
async function loadFonts() {
  await Promise.all(fam().map(f => new Promise(done => {
    if (document.querySelector(`link[data-font="${f}"]`)) return done();
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.dataset.font = f; l.href = fontUrl(f);
    l.onload = l.onerror = done; setTimeout(done, 4000);
    document.head.append(l);
  })));
  await Promise.allSettled(fontFaces().map(x => document.fonts.load(x)));
}
const docHtml = () => {
  const d = DOCS[document.getElementById('doc').value];
  F = d.fonts;
  const boks = 'background:#eef3f8;border-left:3px solid #0e639c;padding:2mm 3mm;font-size:9.5pt';
  const om = `<p class="fonter" style="${boks}"><strong>Hva er Paged.js?</strong> Et åpent JavaScript-bibliotek som deler vanlig HTML og CSS i sider i nettleseren. Det leser CSS-reglene for trykk, som sidestørrelse, marger, sideskift, topp- og bunntekst og sidetall, og legger innholdet ut side for side. I denne poc-en lager det kontrollvisningen og forteller editoren hvor sidene brytes. <strong>Dette eksempelet viser</strong> ${d.om}</p>`;
  const navn = `<p class="fonter"><em>Fonter i dette eksempelet:</em> brødtekst i <strong>${F.body[0]}</strong>, overskrifter i <strong>${F.head[0]}</strong>${F.alt ? `, og <strong>${F.alt[0]}</strong> der det er merket` : ''}. Topp- og bunntekst er satt i Inter.</p>`;
  return d.html().replace('</h1>', ` – ${F.head[0]}</h1>${om}${navn}`);
};
