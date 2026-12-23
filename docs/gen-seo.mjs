// Generates the SEO files from the data inside index.html (PRODUCTS, PX, T):
//   <id>/index.html (one page per pack), sitemap.xml, robots.txt, img/og-<id>.jpg is made separately (see HISTORICO).
// Also refreshes the static product list inside #product-grid (crawler fallback; JS replaces it).
// Run from the repo root: node docs/gen-seo.mjs
import fs from 'node:fs';
const SITE = 'https://motion-galaxy.com';
const html = fs.readFileSync('index.html', 'utf8');
const grab = (start, end) => { const i = html.indexOf(start); const j = html.indexOf(end, i); return html.slice(i, j + end.length); };
const PRODUCTS = new Function(grab('const PRODUCTS = [', '];').replace('const PRODUCTS =', 'return') )();
const PX = new Function(grab('const PX = {', '\n  };').replace('const PX =', 'return'))();
const logo = grab('<symbol id="mg-logo"', '</symbol>');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const copy = (p, l) => p[l] ? p[l] : { h: PX[l][p.id][0], d: PX[l][p.id][1] };
const LANGS = ['pt', 'en', 'es', 'fr', 'de', 'it', 'ja'];
const HTML_LANG = { pt: 'pt-BR', en: 'en', es: 'es', fr: 'fr', de: 'de', it: 'it', ja: 'ja' };
// UI strings of the pack pages (all 7 languages)
const U = {
  pt: { kind: 'Pacote de templates para Final Cut Pro, vendido na FxFactory.', buy: 'Comprar na FxFactory', watch: 'Assistir à demonstração no YouTube', others: 'Outros pacotes', all: 'Todos os produtos', how: 'Compre e instale pela FxFactory, a loja de plug-ins para Final Cut Pro, Motion e Premiere Pro.', tag: 'Templates para Final Cut Pro.', tm: 'Final Cut Pro e Motion são marcas registradas da Apple Inc.', copy: '© 2026 Motion Galaxy. Diretor criativo: Tiago Pacianotto.', titleSfx: 'templates para Final Cut Pro' },
  en: { kind: 'Template pack for Final Cut Pro, sold on FxFactory.', buy: 'Buy on FxFactory', watch: 'Watch the demo on YouTube', others: 'Other packs', all: 'All products', how: 'Buy and install through FxFactory, the plug-in store for Final Cut Pro, Motion and Premiere Pro.', tag: 'Templates for Final Cut Pro.', tm: 'Final Cut Pro and Motion are trademarks of Apple Inc.', copy: '© 2026 Motion Galaxy. Creative director: Tiago Pacianotto.', titleSfx: 'templates for Final Cut Pro' },
  es: { kind: 'Paquete de plantillas para Final Cut Pro, a la venta en FxFactory.', buy: 'Comprar en FxFactory', watch: 'Ver la demostración en YouTube', others: 'Otros paquetes', all: 'Todos los productos', how: 'Compra e instala a través de FxFactory, la tienda de plug-ins para Final Cut Pro, Motion y Premiere Pro.', tag: 'Plantillas para Final Cut Pro.', tm: 'Final Cut Pro y Motion son marcas comerciales de Apple Inc.', copy: '© 2026 Motion Galaxy. Director creativo: Tiago Pacianotto.', titleSfx: 'plantillas para Final Cut Pro' },
  fr: { kind: 'Pack de modèles pour Final Cut Pro, vendu sur FxFactory.', buy: 'Acheter sur FxFactory', watch: 'Voir la démo sur YouTube', others: 'Autres packs', all: 'Tous les produits', how: 'Achetez et installez via FxFactory, la boutique de plug-ins pour Final Cut Pro, Motion et Premiere Pro.', tag: 'Modèles pour Final Cut Pro.', tm: 'Final Cut Pro et Motion sont des marques d’Apple Inc.', copy: '© 2026 Motion Galaxy. Directeur créatif : Tiago Pacianotto.', titleSfx: 'modèles pour Final Cut Pro' },
  de: { kind: 'Vorlagenpaket für Final Cut Pro, erhältlich bei FxFactory.', buy: 'Bei FxFactory kaufen', watch: 'Demo auf YouTube ansehen', others: 'Weitere Pakete', all: 'Alle Produkte', how: 'Kaufen und installieren Sie über FxFactory, den Plug-in-Store für Final Cut Pro, Motion und Premiere Pro.', tag: 'Vorlagen für Final Cut Pro.', tm: 'Final Cut Pro und Motion sind Marken von Apple Inc.', copy: '© 2026 Motion Galaxy. Kreativdirektor: Tiago Pacianotto.', titleSfx: 'Vorlagen für Final Cut Pro' },
  it: { kind: 'Pacchetto di template per Final Cut Pro, in vendita su FxFactory.', buy: 'Acquista su FxFactory', watch: 'Guarda la demo su YouTube', others: 'Altri pacchetti', all: 'Tutti i prodotti', how: 'Acquista e installa tramite FxFactory, lo store di plug-in per Final Cut Pro, Motion e Premiere Pro.', tag: 'Template per Final Cut Pro.', tm: 'Final Cut Pro e Motion sono marchi di Apple Inc.', copy: '© 2026 Motion Galaxy. Direttore creativo: Tiago Pacianotto.', titleSfx: 'template per Final Cut Pro' },
  ja: { kind: 'Final Cut Pro用テンプレートパック。FxFactoryで販売中。', buy: 'FxFactoryで購入', watch: 'YouTubeでデモを見る', others: 'ほかのパック', all: 'すべての製品', how: 'Final Cut Pro、Motion、Premiere Pro向けプラグインストアのFxFactoryで購入・インストールできます。', tag: 'Final Cut Pro用テンプレート。', tm: 'Final Cut ProおよびMotionはApple Inc.の商標です。', copy: '© 2026 Motion Galaxy. クリエイティブディレクター: Tiago Pacianotto', titleSfx: 'Final Cut Pro用テンプレート' }
};
const fx = p => `https://fxfactory.com/info/${p.fx}/`;
const yt = p => `https://www.youtube.com/watch?v=${p.yt}`;
const url = p => `${SITE}/${p.id}/`;

// ---------- pack pages ----------
const css = fs.readFileSync('docs/pack.css', 'utf8');
for (const p of PRODUCTS) {
  const c = copy(p, 'en');
  const title = `${p.name}: ${U.en.titleSfx} | Motion Galaxy`;
  const desc = `${p.name}. ${c.h} ${c.d} Sold on FxFactory.`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': url(p) + '#page', url: url(p), name: title, description: `${c.h} ${c.d}`, inLanguage: 'en', primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}/img/og-${p.id}.jpg` }, isPartOf: { '@id': SITE + '/#site' }, about: { '@type': 'CreativeWork', name: `${p.name} for Final Cut Pro`, description: `${c.h} ${c.d}`, creator: { '@id': SITE + '/#org' } } },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Motion Galaxy', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: p.name, item: url(p) }] }
    ]
  };
  const data = { copy: Object.fromEntries(LANGS.map(l => [l, copy(p, l)])), ui: U };
  const others = PRODUCTS.filter(o => o.id !== p.id).map(o => `<li><a href="/${o.id}/" translate="no">${esc(o.name)}</a></li>`).join('');
  const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url(p)}">
<link rel="icon" href="/img/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<meta name="theme-color" content="#000000">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Motion Galaxy">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url(p)}">
<meta property="og:image" content="${SITE}/img/og-${p.id}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>${css}</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">${logo}</svg>
<header class="nav"><div class="wrap"><a class="brand" href="/" aria-label="Motion Galaxy"><svg class="logo" role="img" aria-label="Motion Galaxy"><use href="#mg-logo"/></svg></a><a class="back" href="/#produtos" data-ui="all">${U.en.all}</a></div></header>
<main class="wrap">
  <article>
    <p class="kind" data-ui="kind">${U.en.kind}</p>
    <h1 translate="no">${esc(p.name)}</h1>
    <p class="headline" id="h">${esc(c.h)}</p>
    <p class="desc" id="d">${esc(c.d)}</p>
    <div class="ctas">
      <a class="btn btn-primary" href="${fx(p)}" target="_blank" rel="noopener" data-ui="buy">${U.en.buy}</a>
      <a class="btn btn-ghost" href="${yt(p)}" target="_blank" rel="noopener" data-ui="watch">${U.en.watch}</a>
    </div>
    <a class="media" href="${yt(p)}" target="_blank" rel="noopener" aria-label="${esc(U.en.watch)}">
      <img src="/img/${p.id}.webp" alt="${esc(p.name)}: Final Cut Pro template pack" width="1280" height="720" decoding="async">
      ${p.vid ? `<video class="pv" muted loop playsinline preload="none" aria-hidden="true" data-src="/video/${p.id}.mp4"></video>` : ''}
    </a>
    <p class="how" data-ui="how">${U.en.how}</p>
  </article>
  <nav class="others" aria-labelledby="o"><h2 id="o" data-ui="others">${U.en.others}</h2><ul>${others}</ul></nav>
</main>
<footer><div class="wrap"><a class="foot-mail" href="mailto:motiongalaxy.templates@gmail.com" translate="no">motiongalaxy.templates@gmail.com</a><p data-ui="tm">${U.en.tm}</p><p data-ui="copy">${U.en.copy}</p></div></footer>
<script>
(function(){
  var D=${JSON.stringify(data)};
  var lang='en'; try{ lang=localStorage.getItem('mg-lang')||'en'; }catch(e){}
  if(D.ui[lang]&&lang!=='en'){
    var u=D.ui[lang], c=D.copy[lang];
    document.documentElement.lang=({pt:'pt-BR'})[lang]||lang;
    document.querySelectorAll('[data-ui]').forEach(function(el){ var k=el.getAttribute('data-ui'); if(u[k]) el.textContent=u[k]; });
    document.getElementById('h').textContent=c.h; document.getElementById('d').textContent=c.d;
  }
  var v=document.querySelector('video.pv');
  if(v && matchMedia('(prefers-reduced-motion: no-preference)').matches && !(navigator.connection&&navigator.connection.saveData)){
    v.src=v.dataset.src; v.addEventListener('playing',function(){v.style.opacity=1;}); v.play().catch(function(){});
  }
})();
</script>
</body>
</html>
`;
  fs.mkdirSync(p.id, { recursive: true });
  fs.writeFileSync(`${p.id}/index.html`, page);
}

// ---------- sitemap + robots ----------
const today = new Date().toISOString().slice(0, 10);
const urls = [SITE + '/', ...PRODUCTS.map(url)];
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);


// ---------- llms.txt (description of the site for AI assistants) ----------
const llms = `# Motion Galaxy

> Motion Galaxy makes customizable templates for Final Cut Pro: titles, transitions, backgrounds and effects. Each pack has a demo video and is sold on FxFactory, the plug-in store for Final Cut Pro, Motion and Premiere Pro. Creative director: Tiago Pacianotto. Contact: motiongalaxy.templates@gmail.com

The site is available in English, Portuguese, Spanish, French, German, Italian and Japanese. Final Cut Pro and Motion are trademarks of Apple Inc.; Motion Galaxy is not endorsed by Apple.

## Template packs

${PRODUCTS.map(p => { const c = copy(p, 'en'); return `- [${p.name}](${url(p)}): ${c.h} ${c.d}`; }).join('\n')}

## Where to buy and watch

- [Motion Galaxy on FxFactory](https://fxfactory.com/search/?keywords=galaxy): all packs, purchase and install
- [YouTube channel @motion-galaxy](https://www.youtube.com/@motion-galaxy): a demo video for every pack
${PRODUCTS.map(p => `- [${p.name} on FxFactory](${fx(p)})`).join('\n')}

## Optional

- [Home page](${SITE}/): overview of all packs
- [Sitemap](${SITE}/sitemap.xml)
`;
fs.writeFileSync('llms.txt', llms);

// ---------- static product list in index.html (crawler fallback; replaced by JS) ----------
const staticList = PRODUCTS.map(p => { const c = copy(p, 'en'); return `        <article class="tile${p.feature ? ' feature' : ''}"><h3 class="name" translate="no"><a href="/${p.id}/">${esc(p.name)}</a></h3><p class="headline">${esc(c.h)}</p><p class="desc">${esc(c.d)}</p><p><a href="${fx(p)}">Buy on FxFactory</a></p></article>`; }).join('\n');
let out = html.replace(/(<div class="grid" id="product-grid">)[\s\S]*?(<\/div>\n    <\/div>\n  <\/section>\n\n  <section id="vantagens")/, `$1\n${staticList}\n      $2`);
const ldHome = { '@context': 'https://schema.org', '@graph': [
  { '@type': 'Organization', '@id': SITE + '/#org', name: 'Motion Galaxy', url: SITE + '/', logo: SITE + '/img/apple-touch-icon.png', email: 'motiongalaxy.templates@gmail.com', sameAs: ['https://www.youtube.com/@motion-galaxy'] },
  { '@type': 'WebSite', '@id': SITE + '/#site', url: SITE + '/', name: 'Motion Galaxy', publisher: { '@id': SITE + '/#org' }, inLanguage: 'en' },
  { '@type': 'ItemList', name: 'Motion Galaxy template packs for Final Cut Pro', itemListElement: PRODUCTS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: url(p), name: p.name })) }
] };
const head = `<title>Motion Galaxy: templates for Final Cut Pro (titles, transitions, effects)</title>
<link rel="canonical" href="${SITE}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Motion Galaxy">
<meta property="og:title" content="Motion Galaxy: templates for Final Cut Pro">
<meta property="og:description" content="Customizable titles, transitions, backgrounds and effects for Final Cut Pro. Sold on FxFactory.">
<meta property="og:url" content="${SITE}/">
<meta property="og:image" content="${SITE}/img/og-home.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ldHome)}</script>`;
out = out.replace(/<title>[\s\S]*?<\/title>(\n<link rel="canonical"[\s\S]*?<\/script>)?/, head);
fs.writeFileSync('index.html', out);
console.log('ok', PRODUCTS.length, 'packs');
