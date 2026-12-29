#!/usr/bin/env node
/* Static site generator for design2.
 * Zero dependencies: node tools/build.mjs
 * Writes plain HTML to the repository root so the site is static-first.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { assert, createCtx, pageDir, absPageUrl, esc, isoToLong } from './lib.mjs';
import { I18N, assertI18nShape } from './i18n.mjs';
import * as data from './data.mjs';
import { renderRecord } from './pages/record.mjs';
import { renderPoster } from './pages/poster.mjs';
import { renderOrder } from './pages/order.mjs';
import { sprite, brandMarkSVG, icon } from './components.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/* ------------------------------------------------------------------ */
/* Data integrity                                                      */
/* ------------------------------------------------------------------ */

const problems = assertI18nShape();
assert(problems.length === 0, `i18n shape mismatch:\n${problems.join('\n')}`);

const { STOCK, PRICES, PHARMACISTS, EXPECTED } = data;
const counts = {
  total: STOCK.length,
  in: STOCK.filter((s) => s.status === 'in').length,
  low: STOCK.filter((s) => s.status === 'low').length,
  out: STOCK.filter((s) => s.status === 'out').length,
};
for (const k of Object.keys(EXPECTED.stock)) {
  assert(counts[k] === EXPECTED.stock[k], `stock ${k}: got ${counts[k]}, expected ${EXPECTED.stock[k]}`);
}
assert(PRICES.length === EXPECTED.prices, `prices: got ${PRICES.length}, expected ${EXPECTED.prices}`);
assert(PHARMACISTS.length === EXPECTED.pharmacists, `pharmacists: got ${PHARMACISTS.length}`);
assert(new Set(PRICES.map((p) => p.brand)).size === PRICES.length, 'duplicate brand names in price list');
assert(new Set(STOCK.map((s) => s.name)).size === STOCK.length, 'duplicate stock names');

/* ------------------------------------------------------------------ */
/* Write helpers                                                       */
/* ------------------------------------------------------------------ */

let written = 0;
function write(rel, content) {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  written++;
  const kb = (Buffer.byteLength(content) / 1024).toFixed(1);
  console.log(`  wrote ${rel.padEnd(34)} ${kb.padStart(7)} kB`);
}

/* ------------------------------------------------------------------ */
/* Pages                                                               */
/* ------------------------------------------------------------------ */

console.log('Building pages…');
const RENDERERS = { record: renderRecord, poster: renderPoster, order: renderOrder };
const pages = [];
for (const lang of ['en', 'hi']) {
  for (const page of ['record', 'poster', 'order']) {
    const ctx = createCtx({ lang, page });
    ctx.data = data;
    const html = RENDERERS[page](ctx);
    const rel = `${pageDir(page, lang)}/index.html`;
    write(rel, html);
    pages.push({ lang, page, rel, html });
  }
}

/* ------------------------------------------------------------------ */
/* Root redirect (meta refresh + JS + visible fallback link)           */
/* ------------------------------------------------------------------ */

const redirect = `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Awadh Hospital Pharmacy — public record</title>
<meta name="description" content="Public, login-free record of Awadh Hospital Pharmacy, Gomti Nagar, Lucknow. Demonstration record with sample data.">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=pharmacy/">
<link rel="canonical" href="${data.SITE.canonicalRecordUrl}">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/css/site.css">
<script>document.documentElement.classList.remove('no-js');document.documentElement.classList.add('js');</script>
<script>location.replace('pharmacy/' + location.hash);</script>
</head>
<body class="page-redirect" id="top">
<main class="redirect-card">
  <span class="badge badge-solid">Public record · Demonstration</span>
  <h1 class="type-h2">Awadh Hospital Pharmacy</h1>
  <p>Opening the public record… If nothing happens, use one of these links.</p>
  <p lang="hi">सार्वजनिक रिकॉर्ड खुल रहा है… नीचे दिए लिंक पर जाएँ।</p>
  <p class="redirect-card__actions"><a class="btn btn-primary" href="pharmacy/">Open the record (English)</a><a class="btn btn-secondary" href="hi/pharmacy/" lang="hi">रिकॉर्ड खोलें (हिंदी)</a></p>
</main>
</body>
</html>
`;
write('index.html', redirect);

/* ------------------------------------------------------------------ */
/* 404 page (served from repo root by GitHub Pages at any depth)       */
/* ------------------------------------------------------------------ */

function notFoundPage(lang) {
  const T = I18N[lang];
  const N = T.notFound;
  const dir = lang === 'hi' ? '/design2/hi/pharmacy/' : '/design2/pharmacy/';
  const htmlLang = lang === 'hi' ? 'hi' : 'en-IN';
  const otherHref = lang === 'hi' ? '/design2/pharmacy/' : '/design2/hi/pharmacy/';
  return `<!doctype html>
<html lang="${htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(N.title)}</title>
<meta name="description" content="${esc(T.meta.notFound.description)}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#fff6df">
<link rel="icon" href="/design2/assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/design2/assets/css/site.css">
</head>
<body class="page-404" data-repo="${data.SITE.repo}">
${sprite()}
<main id="main" class="nf">
  <div class="nf__card">
    <div class="nf__top">
      <a class="brand" href="${dir}">
        ${brandMarkSVG()}
        <span class="brand__text">
          <span class="brand__name">${esc(data.PHARMACY.name)}</span>
          <span class="brand__sub">${esc(T.brand.sub)}</span>
        </span>
      </a>
      <div class="lang-switch" role="group" aria-label="${esc(T.common.language)}">
        <a class="lang-switch__link" href="/design2/pharmacy/" hreflang="en-IN" lang="en-IN"${lang === 'en' ? ' aria-current="true"' : ''}>${esc(I18N[lang].common.langEn)}</a>
        <a class="lang-switch__link" href="/design2/hi/pharmacy/" hreflang="hi" lang="hi"${lang === 'hi' ? ' aria-current="true"' : ''}>${esc(I18N[lang].common.langHi)}</a>
      </div>
    </div>
    <p class="nf__code" aria-hidden="true">${esc(N.code)}</p>
    <h1 class="nf__title">${esc(N.title)}</h1>
    <p class="nf__body">${esc(N.body)}</p>
    <div class="nf__actions">
      <a class="btn btn--primary btn--lg" href="${dir}">${esc(lang === 'hi' ? N.recordHi : N.recordEn)} ${icon('arrow-right')}</a>
      <a class="btn btn--ghost btn--lg" href="${otherHref}"${lang === 'hi' ? '' : ' lang="hi"'} hreflang="${lang === 'hi' ? 'en-IN' : 'hi'}">${esc(lang === 'hi' ? N.recordEn : N.recordHi)}</a>
    </div>
    <p class="nf__demo">${esc(T.demo.footer)}</p>
  </div>
</main>
</body>
</html>
`;
}
write('404.html', notFoundPage('en'));
write('hi/404.html', notFoundPage('hi'));

/* ------------------------------------------------------------------ */
/* sitemap.xml + robots.txt                                            */
/* ------------------------------------------------------------------ */

const sitemapUrls = [];
for (const { lang, page } of pages) {
  const altOther = lang === 'en' ? 'hi' : 'en';
  sitemapUrls.push(`  <url>
    <loc>${absPageUrl(page, lang)}</loc>
    <xhtml:link rel="alternate" hreflang="${lang === 'en' ? 'en-IN' : 'hi'}" href="${absPageUrl(page, lang)}"/>
    <xhtml:link rel="alternate" hreflang="${altOther === 'en' ? 'en-IN' : 'hi'}" href="${absPageUrl(page, altOther)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${absPageUrl(page, 'en')}"/>
  </url>`);
}
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapUrls.join('\n')}
</urlset>
`,
);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${data.SITE.origin}${data.SITE.basePath}/sitemap.xml\n`);
write('.nojekyll', '');

/* ------------------------------------------------------------------ */
/* Build-time content assertions                                       */
/* ------------------------------------------------------------------ */

console.log('Checking generated pages…');
const byKey = Object.fromEntries(pages.map((p) => [`${p.lang}:${p.page}`, p.html]));
for (const lang of ['en', 'hi']) {
  const rec = byKey[`${lang}:record`];
  const T = I18N[lang];
  const required = [
    data.PHARMACY.name,
    data.PHARMACY.holder,
    'LKO/20/2026/01847',
    'LKO/21/2026/01848',
    'LKO/20F/2026/01849',
    'UP/SPC/2014/04821',
    'UP/SPC/2018/11276',
    'tel:+919000000000',
    '+91 90000 00000',
    data.SITE.canonicalRecordUrl,
    T.stock.indicativeHtml.split('<strong>')[1].split('</strong>')[0],
    T.price.cols.ptr,
    T.price.cols.ptc,
  ];
  for (const needle of required) {
    assert(rec.includes(needle), `[${lang}:record] missing required text: ${needle}`);
  }
  assert((rec.match(/data-stock-row/g) || []).length === 28, `[${lang}:record] expected 28 stock rows`);
  assert((rec.match(/data-price-row/g) || []).length === 20, `[${lang}:record] expected 20 price rows`);
  assert((rec.match(/<h1[\s>]/g) || []).length === 1, `[${lang}:record] expected exactly one h1`);
  assert(rec.includes('lang="hi"') || lang === 'en', `[hi:record] missing lang="hi" marker`);
  assert(!/lorem ipsum/i.test(rec), 'placeholder lorem text found');

  const ord = byKey[`${lang}:order`];
  for (const id of ['id="dpco-25"', 'id="order"', 'id="direction-1"', 'id="direction-2"', 'id="direction-3"', 'id="direction-4"', 'id="price-format"', 'id="copy-forwarded"']) {
    assert(ord.includes(id), `[${lang}:order] missing anchor ${id}`);
  }
  assert(ord.includes('It shall be mandatory for every pharmacy (Retail) to set up a public website'), `[${lang}:order] transcript wording missing`);
  const signedNote = lang === 'en' ? 'signed original prevails' : 'हस्ताक्षरित मूल प्रति ही प्रामाणिक है';
  assert(ord.includes(signedNote), `[${lang}:order] signed-original note missing`);
  const noAffiliation = lang === 'en' ? 'not affiliated with the Government of Uttar Pradesh' : 'उत्तर प्रदेश सरकार से इसका किसी प्रकार का संबंध नहीं है';
  assert(ord.includes(noAffiliation), `[${lang}:order] no-affiliation note missing`);
}
assert(byKey['en:record'].includes('indicative — please call to confirm'), 'EN indicative phrase missing');
assert(byKey['hi:record'].includes('यह जानकारी सांकेतिक है — पुष्टि के लिए कृपया फोन करें'), 'HI indicative phrase missing');
assert(byKey['en:record'].includes('PTR: Price to Retail (Hospital)'), 'EN PTR header missing');
assert(byKey['en:record'].includes('PTC: Price to Consumer'), 'EN PTC header missing');

/* Stale asset references: every local href/src in generated pages must exist on disk
 * (QR, poster previews and PDFs are produced by `npm run assets`; they are checked in). */
const assetRefRe = /(?:href|src)="((?!https?:|mailto:|tel:|#|\/design2)[^"#?]+)"/g;
const missing = new Set();
for (const p of pages) {
  const dir = path.posix.dirname(p.rel);
  for (const m of p.html.matchAll(assetRefRe)) {
    const ref = m[1];
    if (ref === '' || ref.endsWith('/')) continue;
    const resolved = path.posix.normalize(path.posix.join(dir, ref));
    if (!fs.existsSync(path.join(ROOT, resolved))) missing.add(`${p.rel} -> ${ref}`);
  }
}
const allowMissing = process.argv.includes('--allow-missing-assets');
if (missing.size) {
  if (allowMissing) {
    console.log(`  note: ${missing.size} asset reference(s) not built yet (run npm run assets):`);
    for (const m of [...missing].slice(0, 12)) console.log(`    - ${m}`);
  } else {
    throw new Error(`Missing referenced files:\n${[...missing].join('\n')}`);
  }
}

console.log(`Done. ${written} files written. Stock: ${counts.in} in / ${counts.low} low / ${counts.out} out. Prices: ${PRICES.length}.`);
console.log(`Dates: stock updated ${isoToLong(data.META.stockUpdatedISO)}, next ${isoToLong(data.META.stockNextISO)}, prices effective ${isoToLong(data.META.priceEffectiveISO)}.`);
