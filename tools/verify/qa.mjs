#!/usr/bin/env node
/* tools/verify/qa.mjs — browser QA for design2 (Playwright + axe-core).
 *
 * Serves the repository over HTTP on an ephemeral local port, then checks every
 * page at every required viewport: overflow, console/page/network errors, h1,
 * header overlap, broken images, landmarks, data counts, links/anchors/assets,
 * fonts, axe (WCAG 2 A/AA + best-practice), interactions, reduced motion,
 * no-JS fallback, first-viewport licence visibility, print emulation and
 * screenshots/print PDFs for the Python asset checks (tools/verify/check_assets.py).
 *
 * Usage:
 *   node tools/verify/qa.mjs
 *   node tools/verify/qa.mjs --url https://subham460.github.io/design2/
 *
 * Artifacts (screenshots, poster renders, print PDFs, qa-report.json) go to
 * qa-output/ (gitignored). Exit code 0 = every check passed.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

import { I18N } from '../i18n.mjs';
import { STOCK, PRICES, PHARMACISTS, EXPECTED, PHARMACY, SITE, META, ASSETS } from '../data.mjs';
import { absPageUrl, fill, inr, isoToLong } from '../lib.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'qa-output');
const SHOTS = path.join(OUT, 'screens');

const require = createRequire(import.meta.url);
let axeSource;
try {
  axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
} catch (e) {
  console.error('axe-core is not installed. Run `npm install` first.');
  process.exit(2);
}

/* ------------------------------------------------------------------ */
/* Options, result collection, small helpers                           */
/* ------------------------------------------------------------------ */

const argv = process.argv.slice(2);
const urlArg = argv.indexOf('--url');
const remoteUrl = urlArg !== -1 ? argv[urlArg + 1] : null;
const isRemote = Boolean(remoteUrl);

const WIDTHS = [1440, 1280, 1024, 961, 820, 768, 600, 390, 360, 320];
const heightFor = (w) => (w === 390 ? 844 : w === 360 ? 800 : w === 320 ? 700 : 900);

const PAGES = [
  { name: 'record', kind: 'record', lang: 'en', path: 'pharmacy/' },
  { name: 'record-hi', kind: 'record', lang: 'hi', path: 'hi/pharmacy/' },
  { name: 'poster', kind: 'poster', lang: 'en', path: 'poster/' },
  { name: 'poster-hi', kind: 'poster', lang: 'hi', path: 'hi/poster/' },
  { name: 'order', kind: 'order', lang: 'en', path: 'order/' },
  { name: 'order-hi', kind: 'order', lang: 'hi', path: 'hi/order/' },
  { name: '404', kind: 'notfound', lang: 'en', path: '404.html', prefix: true },
  { name: '404-hi', kind: 'notfound', lang: 'hi', path: 'hi/404.html', prefix: true },
];
const ROOT_REDIRECT = { name: 'root', kind: 'redirect', lang: 'en', path: '' };

let passCount = 0;
const failures = [];
function ok(cond, label, detail = '') {
  if (cond) {
    passCount += 1;
    return true;
  }
  const entry = { label, detail: String(detail || '').slice(0, 1200) };
  failures.push(entry);
  console.log(`  ✗ ${entry.label}${entry.detail ? ` — ${entry.detail}` : ''}`);
  return false;
}
function section(title) {
  console.log(`\n■ ${title}`);
}
async function runPool(items, limit, worker) {
  let idx = 0;
  const runners = Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, async () => {
    while (idx < items.length) {
      const i = idx;
      idx += 1;
      await worker(items[idx - 1], i);
    }
  });
  await Promise.all(runners);
}
const localUrl = (rel) => new URL(rel, baseUrl).href;

/* ------------------------------------------------------------------ */
/* Static file server (local mode)                                     */
/* ------------------------------------------------------------------ */

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
};

function startServer(root) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      try {
        const u = new URL(req.url, 'http://localhost');
        let pathname = decodeURIComponent(u.pathname);
        /* Mirror GitHub Pages' project base path so 404.html works locally too. */
        let prefixed = false;
        if (pathname === '/design2' || pathname === '/design2/') {
          prefixed = true;
          pathname = '/';
        } else if (pathname.startsWith('/design2/')) {
          prefixed = true;
          pathname = pathname.slice('/design2'.length);
        }
        let file = path.normalize(path.join(root, pathname));
        if (file !== root && !file.startsWith(root + path.sep)) {
          res.writeHead(403);
          return res.end('Forbidden');
        }
        if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
          if (!u.pathname.endsWith('/')) {
            res.writeHead(301, { Location: u.pathname + '/' + u.search });
            return res.end();
          }
          file = path.join(file, 'index.html');
        }
        if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          return res.end('Not found' + (prefixed ? '' : ''));
        }
        res.writeHead(200, {
          'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
          'Cache-Control': 'no-store',
        });
        if (req.method === 'HEAD') return res.end();
        fs.createReadStream(file).pipe(res);
      } catch (e) {
        res.writeHead(500);
        res.end('Server error: ' + e.message);
      }
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

/* ------------------------------------------------------------------ */
/* Browser helpers                                                     */
/* ------------------------------------------------------------------ */

let baseUrl;
let prefixBase;
let serverHandle = null;
let browser;

if (isRemote) {
  baseUrl = remoteUrl.endsWith('/') ? remoteUrl : remoteUrl + '/';
  prefixBase = baseUrl;
} else {
  serverHandle = await startServer(ROOT);
  baseUrl = `http://127.0.0.1:${serverHandle.port}/`;
  prefixBase = `${baseUrl}design2/`;
}
const siteOrigin = new URL(baseUrl).origin;
const ARTIFACTS = isRemote ? path.join(OUT, 'prod') : OUT;
const SCREEN_DIR = path.join(ARTIFACTS, 'screens');
fs.mkdirSync(SCREEN_DIR, { recursive: true });

function pageUrl(pd) {
  return new URL(pd.path, pd.prefix ? prefixBase : baseUrl).href;
}

async function openPage({ url, width = 1440, height = 900, rootRedirect = false, ...ctxOptions }) {
  const context = await browser.newContext({ viewport: { width, height }, ...ctxOptions });
  const page = await context.newPage();
  const net = { consoleErrors: [], pageErrors: [], failed: [], bad: [], external: [], fonts: [] };
  page.on('console', (m) => {
    if (m.type() === 'error') net.consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => net.pageErrors.push(e.message));
  page.on('request', (r) => {
    try {
      const u = new URL(r.url());
      if (u.origin !== siteOrigin && !['data:', 'blob:'].includes(u.protocol)) net.external.push(r.url());
    } catch {
      /* ignore malformed request URLs */
    }
  });
  page.on('requestfailed', (r) => {
    const failure = r.failure()?.errorText || 'failed';
    /* The root redirect page aborts its own document request when JS replaces
       the location; that is a Playwright artifact, not a failed asset. */
    if (rootRedirect && r.resourceType() === 'document' && failure.includes('ERR_ABORTED')) return;
    net.failed.push(`${r.url()} (${failure})`);
  });
  page.on('response', (r) => {
    if (r.status() >= 400) net.bad.push(`${r.status()} ${r.url()}`);
    if (/\.woff2(\?|$)/.test(r.url())) net.fonts.push({ file: r.url().split('/').pop().split('?')[0], status: r.status() });
  });
  return { context, page, net };
}

async function settle(page) {
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
      img.loading = 'eager';
    });
    await Promise.all(
      [...document.images].map((img) => {
        if (img.complete) return null;
        return new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
          setTimeout(resolve, 2500);
        });
      }),
    );
  });
}

async function withPage(url, options, fn) {
  const { context, page, net } = await openPage({ url, rootRedirect: false, ...options });
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    await settle(page);
    return await fn(page, net);
  } finally {
    await context.close();
  }
}

/* ------------------------------------------------------------------ */
/* Generic page audit                                                  */
/* ------------------------------------------------------------------ */

const RUNNING = new Set();

async function auditPage(pd, width, opts = {}) {
  const tag = `${pd.name}@${width}`;
  if (RUNNING.has(tag)) return;
  RUNNING.add(tag);
  const url = pageUrl(pd);
  const height = opts.height || heightFor(width);
  let context;
  try {
    const opened = await openPage({ url, width, height, rootRedirect: pd.kind === 'redirect' });
    context = opened.context;
    const { page, net } = opened;
    const resp = await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    const status = resp ? resp.status() : 0;
    await settle(page);
    await page.waitForTimeout(120);

    const info = await page.evaluate(() => {
      const de = document.documentElement;
      const imgs = [...document.images];
      const broken = imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.currentSrc || i.src);

      const header = document.querySelector('[data-header]');
      const overlaps = [];
      if (header) {
        const kids = [...header.querySelectorAll(':scope > *, :scope > div > *')].filter((el) => {
          const s = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0;
        });
        for (let i = 0; i < kids.length; i += 1) {
          for (let j = i + 1; j < kids.length; j += 1) {
            if (kids[i].contains(kids[j]) || kids[j].contains(kids[i])) continue;
            const a = kids[i].getBoundingClientRect();
            const b = kids[j].getBoundingClientRect();
            const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (ox > 2 && oy > 2) overlaps.push(`${kids[i].className || kids[i].tagName} × ${kids[j].className || kids[j].tagName}`);
          }
        }
      }

      const scrollRegions = [...document.querySelectorAll('*')]
        .filter((el) => {
          if (el === de || el === document.body) return false;
          const s = getComputedStyle(el);
          if (!/(auto|scroll)/.test(s.overflowX + s.overflowY)) return false;
          return el.scrollWidth - el.clientWidth > 2 || el.scrollHeight - el.clientHeight > 2;
        })
        .map((el) => ({
          cls: typeof el.className === 'string' ? el.className : el.tagName,
          tabindex: el.getAttribute('tabindex'),
          role: el.getAttribute('role'),
          label: el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || '',
        }));

      const sheet = document.querySelector('[data-poster-sheet]');
      const sheetRect = sheet ? sheet.getBoundingClientRect() : null;
      const canonical = document.querySelector('link[rel="canonical"]');
      const alt = (hreflang) => document.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`);
      const metaDesc = document.querySelector('meta[name="description"]');
      const formatWrap = document.querySelector('.order-format-wrap');
      const fontFaces = document.fonts ? [...document.fonts] : [];

      return {
        sw: de.scrollWidth,
        cw: de.clientWidth,
        h1: document.querySelectorAll('h1').length,
        lang: de.lang,
        dataPage: de.getAttribute('data-page'),
        dataLang: de.getAttribute('data-lang'),
        title: document.title,
        metaDescription: metaDesc ? metaDesc.getAttribute('content') || '' : '',
        canonical: canonical ? canonical.getAttribute('href') : '',
        altEn: alt('en-IN') ? alt('en-IN').getAttribute('href') : '',
        altHi: alt('hi') ? alt('hi').getAttribute('href') : '',
        altDefault: alt('x-default') ? alt('x-default').getAttribute('href') : '',
        url: location.href,
        broken,
        overlaps,
        scrollRegions,
        mainCount: document.querySelectorAll('main').length,
        headerCount: document.querySelectorAll('header.site-header').length,
        footerCount: document.querySelectorAll('footer.site-footer').length,
        skipLink: Boolean(document.querySelector('.skip-link[href="#main"]')),
        stockRows: document.querySelectorAll('[data-stock-row]').length,
        priceRows: document.querySelectorAll('[data-price-row]').length,
        pharmCards: document.querySelectorAll('.pharmacist-card').length,
        telLinks: document.querySelectorAll('a[href^="tel:"]').length,
        langLinks: document.querySelectorAll('.lang-switch__link').length,
        currentLangLinks: document.querySelectorAll('.lang-switch__link[aria-current="true"]').length,
        qrImgs: [...document.querySelectorAll('img[src*="qr-pharmacy"]')].map((i) => i.complete && i.naturalWidth > 0),
        previewImgs: [...document.querySelectorAll('img[src*="poster-preview"]')].map((i) => i.complete && i.naturalWidth > 0),
        posterSheet: document.querySelectorAll('[data-poster-sheet]').length,
        sheetRect,
        orderDoc: document.querySelectorAll('article.order-doc').length,
        formatWrap: formatWrap
          ? { tabindex: formatWrap.getAttribute('tabindex'), role: formatWrap.getAttribute('role'), label: formatWrap.getAttribute('aria-label') || '' }
          : null,
        anchors: ['dpco-25', 'order', 'direction-1', 'direction-2', 'direction-3', 'direction-4', 'price-format', 'copy-forwarded'].filter((id) => document.getElementById(id)).length,
        nfCard: document.querySelectorAll('.nf__card').length,
        fontsStatus: document.fonts ? document.fonts.status : 'unsupported',
        loadedFamilies: [...new Set(fontFaces.filter((f) => f.status === 'loaded').map((f) => f.family))],
        fontCheckEn: document.fonts ? (document.fonts.check('16px "Fredoka"', 'Public record') && document.fonts.check('16px "Nunito"', 'Public record')) : false,
        fontCheckHi: document.fonts ? (document.fonts.check('16px "Noto Sans Devanagari"', 'हिंदी') || document.fonts.check('16px "Fredoka"', 'हिंदी')) : false,
      };
    });

    ok(status === 200, `${tag} HTTP 200`, `got ${status}`);
    ok(info.lang === (pd.lang === 'hi' ? 'hi' : 'en-IN'), `${tag} html lang`, `got ${info.lang}`);

    if (pd.kind === 'redirect') {
      const wantPath = new URL('pharmacy/', baseUrl).pathname;
      const got = new URL(info.url);
      ok(got.pathname === wantPath && got.search === '', `${tag} redirects to the record`, got.pathname + got.search);
    } else {
      const want = new URL(url);
      const got = new URL(info.url);
      ok(got.pathname === want.pathname && got.search === '' && got.hash === '', `${tag} stays on ${want.pathname}`, info.url);
    }
    if (pd.kind !== 'redirect' && pd.kind !== 'notfound') {
      ok(info.dataPage === pd.kind && info.dataLang === pd.lang, `${tag} data-page/data-lang`, `${info.dataPage}/${info.dataLang}`);
    }

    const netErrors = [...net.consoleErrors, ...net.pageErrors.map((e) => `pageerror: ${e}`), ...net.failed.map((e) => `requestfailed: ${e}`), ...net.bad.map((e) => `bad response: ${e}`)];
    ok(netErrors.length === 0, `${tag} no console/page/network errors`, netErrors.join(' ; '));
    ok(net.external.length === 0, `${tag} no third-party runtime requests`, [...new Set(net.external)].join(', '));

    ok(info.sw <= info.cw + 1, `${tag} no horizontal overflow`, `scrollWidth ${info.sw} > clientWidth ${info.cw}`);
    ok(info.h1 === 1, `${tag} exactly one h1`, `found ${info.h1}`);
    ok(info.broken.length === 0, `${tag} no broken images`, info.broken.join(', '));
    ok(info.overlaps.length === 0, `${tag} no header child overlap`, info.overlaps.join(', '));
    const badRegions = info.scrollRegions.filter((r) => !(r.tabindex !== null && Number(r.tabindex) >= 0 && r.label));
    ok(badRegions.length === 0, `${tag} scrollable regions focusable + labelled`, JSON.stringify(badRegions));

    if (pd.kind === 'notfound') {
      ok(info.mainCount === 1 && info.nfCard === 1, `${tag} 404 card landmark`, `main=${info.mainCount} nf=${info.nfCard}`);
    } else {
      ok(info.mainCount === 1 && info.headerCount === 1 && info.footerCount === 1, `${tag} header/main/footer landmarks`, `main=${info.mainCount} header=${info.headerCount} footer=${info.footerCount}`);
      ok(info.skipLink, `${tag} skip link to #main`);
      ok(info.langLinks === 2 && info.currentLangLinks === 1, `${tag} language switcher (2 links, 1 current)`, `links=${info.langLinks} current=${info.currentLangLinks}`);
    }

    if (pd.kind === 'record') {
      ok(info.stockRows === EXPECTED.stock.total, `${tag} 28 stock rows`, `got ${info.stockRows}`);
      ok(info.priceRows === EXPECTED.prices, `${tag} 20 price rows`, `got ${info.priceRows}`);
      ok(info.pharmCards === EXPECTED.pharmacists, `${tag} 2 pharmacist cards`, `got ${info.pharmCards}`);
      ok(info.telLinks >= 3, `${tag} tel: links present (>=3)`, `got ${info.telLinks}`);
      ok(info.previewImgs.length >= 1 && info.previewImgs.every(Boolean), `${tag} poster preview image loaded`);
    }
    if (pd.kind === 'poster') {
      ok(info.posterSheet === 1, `${tag} poster sheet present`, `got ${info.posterSheet}`);
      ok(info.qrImgs.length >= 1 && info.qrImgs.every(Boolean), `${tag} QR image loaded`);
      ok(
        Boolean(info.sheetRect) && info.sheetRect.width > 200 && info.sheetRect.left >= -1 && info.sheetRect.right <= info.cw + 1,
        `${tag} poster sheet fits viewport`,
        JSON.stringify(info.sheetRect),
      );
    }
    if (pd.kind === 'order') {
      ok(info.orderDoc === 1, `${tag} transcript present`, `got ${info.orderDoc}`);
      ok(info.anchors === 8, `${tag} 8 transcript anchors`, `got ${info.anchors}`);
      ok(
        Boolean(info.formatWrap) && info.formatWrap.tabindex === '0' && info.formatWrap.role === 'region' && info.formatWrap.label.length > 0,
        `${tag} price-format scroll region focusable + labelled`,
        JSON.stringify(info.formatWrap),
      );
    }

    if (opts.fonts) {
      ok(net.fonts.length > 0 && net.fonts.every((f) => f.status === 200), `${tag} font requests succeed`, JSON.stringify(net.fonts));
      ok(info.fontsStatus === 'loaded' && info.loadedFamilies.length > 0, `${tag} document fonts loaded`, `${info.fontsStatus} [${info.loadedFamilies.join(', ')}]`);
      if (pd.lang === 'hi') {
        ok(net.fonts.some((f) => /noto-sans-devanagari\.woff2$/.test(f.file) && f.status === 200), `${tag} Devanagari woff2 requested`, JSON.stringify(net.fonts));
      } else {
        ok(net.fonts.some((f) => /(fredoka|nunito)-latin\.woff2$/.test(f.file) && f.status === 200), `${tag} Latin woff2 requested`, JSON.stringify(net.fonts));
      }
      ok(info.fontCheckEn, `${tag} Fredoka + Nunito cover Latin`, `latin=${info.fontCheckEn}`);
      if (pd.lang === 'hi') {
        ok(info.fontCheckHi, `${tag} Noto Sans Devanagari covers Devanagari`, `devanagari=${info.fontCheckHi}`);
      }
    }

    if (opts.deep && pd.kind !== 'redirect') {
      const T = I18N[pd.lang];
      const wantTitle = pd.kind === 'notfound' ? T.notFound.title : T.meta[pd.kind].title;
      const wantDesc = pd.kind === 'notfound' ? T.meta.notFound.description : T.meta[pd.kind].description;
      ok(info.title === wantTitle, `${tag} title`, `got "${info.title}" want "${wantTitle}"`);
      ok(info.metaDescription === wantDesc, `${tag} meta description`, `got "${info.metaDescription.slice(0, 80)}…"`);
      if (pd.lang === 'hi') {
        ok(/[\u0900-\u097F]/.test(info.title) && /[\u0900-\u097F]/.test(info.metaDescription), `${tag} Hindi title/description in Devanagari`);
      }
      if (pd.kind !== 'notfound') {
        ok(info.canonical === absPageUrl(pd.kind, pd.lang), `${tag} canonical URL`, `got ${info.canonical}`);
        ok(
          info.altEn === absPageUrl(pd.kind, 'en') && info.altHi === absPageUrl(pd.kind, 'hi') && info.altDefault === absPageUrl(pd.kind, 'en'),
          `${tag} hreflang alternates`,
          `${info.altEn} | ${info.altHi} | ${info.altDefault}`,
        );
      }
    }
  } catch (e) {
    ok(false, `${tag} audit completed without throwing`, e.stack || e.message);
  } finally {
    if (context) await context.close();
    RUNNING.delete(tag);
  }
}

async function responsiveMatrix() {
  section('Responsive matrix — all pages × 10 widths + root redirect');
  const tasks = [];
  for (const pd of PAGES) for (const w of WIDTHS) tasks.push({ pd, w });
  for (const w of WIDTHS) tasks.push({ pd: ROOT_REDIRECT, w });
  await runPool(tasks, 4, ({ pd, w }) => auditPage(pd, w, { deep: w === 1440, fonts: w === 1440 || w === 390 }));

  /* 404 files are also checks at 1440/390 in PAGES; ensure both languages at both critical widths. */
  section('Header breakpoint — 1080 vs 1081');
  await runPool(
    [1080, 1081].map((w) => ({ w, pd: PAGES[0] })),
    2,
    async ({ w, pd }) => {
      await withPage(pageUrl(pd), { width: w, height: 900 }, async (page) => {
        const toggleVisible = await page.locator('[data-nav-toggle]').isVisible();
        const navVisible = await page.locator('.site-nav').isVisible();
        if (w === 1080) ok(toggleVisible && !navVisible, '@1080 mobile toggle shown, desktop nav hidden', `toggle=${toggleVisible} nav=${navVisible}`);
        else ok(!toggleVisible && navVisible, '@1081 desktop nav shown, mobile toggle hidden', `toggle=${toggleVisible} nav=${navVisible}`);
      });
    },
  );
}

/* ------------------------------------------------------------------ */
/* Content, data and first-viewport checks                             */
/* ------------------------------------------------------------------ */

async function recordChecks(lang) {
  const T = I18N[lang];
  const tag = `content-${lang}`;
  const url = new URL(`${lang === 'hi' ? 'hi/' : ''}pharmacy/`, baseUrl).href;
  const strong = ((T.stock.indicativeHtml.match(/<strong>(.*?)<\/strong>/) || [])[1] || '').trim();

  const required = [
    T.hero.eyebrowA,
    T.hero.eyebrowB,
    T.licence.title,
    T.licence.nameLabel,
    T.licence.holderLabel,
    T.licence.numbersLabel,
    T.licence.addressLabel,
    PHARMACY.name,
    PHARMACY.holder,
    PHARMACY.addressFull,
    ...PHARMACY.licences.flatMap((l) => [l.form, l.number]),
    T.pharmacists.title,
    T.pharmacists.regLabel,
    T.pharmacists.roles.inCharge,
    T.pharmacists.roles.hospital,
    ...PHARMACISTS.flatMap((p) => [p.name, p.regNo]),
    T.demo.photoNote,
    T.stock.eyebrow,
    T.stock.title,
    T.stock.lastUpdated,
    T.stock.nextRefresh,
    T.stock.status.in,
    T.stock.status.low,
    T.stock.status.out,
    strong,
    PHARMACY.phoneDisplay,
    T.price.eyebrow,
    T.price.title,
    T.price.ptrTitle,
    T.price.ptrDef,
    T.price.ptcTitle,
    T.price.ptcDef,
    T.price.effective,
    T.price.perPack,
    ...Object.values(T.price.cols),
    T.corrections.title,
    T.corrections.body,
    T.corrections.phoneLabel,
    T.corrections.hoursLabel,
    T.demo.footer,
    T.demo.stockNote,
    T.demo.priceNote,
    T.demo.placeholderNote,
    T.common.demoPill,
    T.common.sampleData,
    T.posterSec.title,
    T.posterSec.ctaPoster,
    T.posterSec.caption,
    T.footer.tagline,
    T.footer.privacy,
    fill(T.footer.placeholder, { phone: PHARMACY.phoneDisplay, email: PHARMACY.email }),
  ];

  await withPage(url, { width: 1440, height: 900 }, async (page, net) => {
    const d = await page.evaluate(() => {
      const text = (sel) => (document.querySelector(sel)?.textContent || '').replace(/\s+/g, ' ').trim();
      const rows = [...document.querySelectorAll('[data-price-row]')].map((tr) => ({
        brand: (tr.querySelector('.p-brand .cell-value')?.textContent || '').trim(),
        manufacturer: (tr.querySelector('.p-manu .cell-value')?.textContent || '').trim(),
        generic: (tr.querySelector('.p-generic .cell-value')?.textContent || '').trim(),
        ptr: (tr.querySelector('.p-ptr .cell-value')?.textContent || '').trim(),
        ptc: (tr.querySelector('.p-ptc .cell-value')?.textContent || '').trim(),
        labels: [...tr.querySelectorAll('.cell-label')].map((el) => el.textContent.trim()),
        valueCount: tr.querySelectorAll('.cell-value').length,
        labelDisplay: [...tr.querySelectorAll('.cell-label')].map((el) => getComputedStyle(el).display),
      }));
      const stock = [...document.querySelectorAll('[data-stock-row]')].map((tr) => {
        const st = tr.querySelector('.stock-status .status');
        return { name: (tr.querySelector('.stock-item__name')?.textContent || '').trim(), status: (st?.textContent || '').trim(), cls: st?.className || '' };
      });
      const scroll = document.querySelector('[data-price-root] .table-scroll');
      const css = (sel, pseudo) => (document.querySelector(sel) ? getComputedStyle(document.querySelector(sel), pseudo || null) : null);
      return {
        text: document.body.textContent.replace(/\s+/g, ' ').trim(),
        visibleText: document.body.innerText.replace(/\s+/g, ' '),
        stockCaption: text('#stock-table caption'),
        priceCaption: text('#price-table caption'),
        priceHead: [...document.querySelectorAll('#price-table thead th')].map((th) => th.textContent.trim()),
        priceScope: [...document.querySelectorAll('#price-table thead th')].map((th) => th.getAttribute('scope')),
        stockHead: [...document.querySelectorAll('#stock-table thead th')].map((th) => th.textContent.trim()),
        stockScope: [...document.querySelectorAll('#stock-table thead th')].map((th) => th.getAttribute('scope')),
        stockScrollable: scroll ? scroll.scrollWidth - scroll.clientWidth : 0,
        priceOverflow: scroll ? getComputedStyle(scroll).overflowX : '',
        pharmImgs: [...document.querySelectorAll('.pharmacist-card__photo img')].map((img) => ({
          alt: img.getAttribute('alt') || '',
          fit: getComputedStyle(img).objectFit,
          loaded: img.complete && img.naturalWidth > 0,
        })),
        orderNote: text('.order-lang-note'),
        priceHeadDisplay: css('#price-table thead')?.display || '',
        cellLabelDisplay: css('.price-table .cell-label')?.display || '',
        statusRole: document.querySelector('[data-stock-count]')?.getAttribute('role') || '',
        statusLive: document.querySelector('[data-stock-count]')?.getAttribute('aria-live') || '',
        rows,
        stock,
      };
    });

    const missing = required.filter((s) => s && !d.text.includes(s));
    ok(missing.length === 0, `${tag} all P0 strings visible`, missing.slice(0, 12).join(' | '));
    ok(net.consoleErrors.length === 0 && net.pageErrors.length === 0 && net.bad.length === 0, `${tag} no runtime errors`, JSON.stringify({ c: net.consoleErrors, p: net.pageErrors, b: net.bad }));

    /* Stock table. */
    ok(d.stockHead.length === 3 && d.stockScope.every((s) => s === 'col'), `${tag} stock table headers scope=col`, d.stockHead.join(' | '));
    ok(d.stockCaption.includes(String(EXPECTED.stock.total)) && d.stockCaption.includes(isoToLong(META.stockUpdatedISO, lang)), `${tag} stock caption has total + date`, d.stockCaption);
    const counts = { in: 0, low: 0, out: 0 };
    const statusExpected = { in: T.stock.status.in, low: T.stock.status.low, out: T.stock.status.out };
    const statusProblems = [];
    d.stock.forEach((row, i) => {
      const key = row.cls.includes('status--in') ? 'in' : row.cls.includes('status--low') ? 'low' : row.cls.includes('status--out') ? 'out' : null;
      if (!key) {
        statusProblems.push(`row ${i + 1}: no status class`);
        return;
      }
      counts[key] += 1;
      if (row.status !== statusExpected[key]) statusProblems.push(`row ${i + 1}: "${row.status}" != "${statusExpected[key]}"`);
      if (STOCK[i] && row.name !== STOCK[i].name) statusProblems.push(`row ${i + 1} name "${row.name}" != "${STOCK[i].name}"`);
    });
    ok(statusProblems.length === 0, `${tag} every stock row has localized text status`, statusProblems.slice(0, 8).join(' ; '));
    ok(counts.in === EXPECTED.stock.in && counts.low === EXPECTED.stock.low && counts.out === EXPECTED.stock.out, `${tag} stock status counts 20/6/2`, JSON.stringify(counts));

    /* Price table. */
    ok(d.priceHead.length === 5 && d.priceScope.every((s) => s === 'col'), `${tag} price table 5 headers scope=col`, d.priceHead.join(' | '));
    const wantCols = [T.price.cols.manufacturer, T.price.cols.brand, T.price.cols.generic, T.price.cols.ptr, T.price.cols.ptc];
    ok(JSON.stringify(d.priceHead) === JSON.stringify(wantCols), `${tag} price headers exact`, d.priceHead.join(' | '));
    ok(d.priceCaption.includes(String(EXPECTED.prices)) && d.priceCaption.includes(isoToLong(META.priceEffectiveISO, lang)), `${tag} price caption has total + effective date`, d.priceCaption);
    ok(d.rows.length === EXPECTED.prices, `${tag} price row data count`, `got ${d.rows.length}`);
    const priceProblems = [];
    d.rows.forEach((row, i) => {
      const src = PRICES.find((p) => p.brand === row.brand) || PRICES[i];
      if (!src) return priceProblems.push(`row ${i + 1}: unknown brand ${row.brand}`);
      if (row.brand !== src.brand) priceProblems.push(`row ${i + 1} brand ${row.brand}`);
      if (row.manufacturer !== src.manufacturer) priceProblems.push(`row ${i + 1} manufacturer`);
      if (row.generic !== src.generic) priceProblems.push(`row ${i + 1} generic`);
      if (row.ptr !== inr(src.ptr)) priceProblems.push(`row ${i + 1} PTR ${row.ptr} != ${inr(src.ptr)}`);
      if (row.ptc !== inr(src.ptc)) priceProblems.push(`row ${i + 1} PTC ${row.ptc} != ${inr(src.ptc)}`);
      if (row.valueCount !== 5) priceProblems.push(`row ${i + 1} value count ${row.valueCount}`);
      if (JSON.stringify(row.labels) !== JSON.stringify(wantCols)) priceProblems.push(`row ${i + 1} labels ${row.labels.join('|')}`);
    });
    ok(priceProblems.length === 0, `${tag} 20 price rows match data + INR format + DOM labels`, priceProblems.slice(0, 8).join(' ; '));

    /* Images. */
    ok(d.pharmImgs.length === EXPECTED.pharmacists, `${tag} 2 pharmacist photos`, `got ${d.pharmImgs.length}`);
    ok(
      d.pharmImgs.every((im) => im.loaded && /cover|contain/.test(im.fit) && im.alt.length > 0),
      `${tag} pharmacist photos loaded, not distorted, have alt text`,
      JSON.stringify(d.pharmImgs),
    );
    ok(/[\u0900-\u097F]/.test(d.pharmImgs.map((i) => i.alt).join(' ')) === (lang === 'hi'), `${tag} photo alt text language`);

    /* Live regions. */
    ok(d.statusRole === 'status' && d.statusLive === 'polite', `${tag} result counts are polite live regions`, `${d.statusRole}/${d.statusLive}`);

    if (lang === 'hi') {
      const english = [
        'Last updated',
        'Next refresh',
        'In stock',
        'Low stock',
        'Out of stock',
        'Effective date',
        'Manufacturer name',
        'Brand name',
        'Generic drug name',
        'PTR: Price to Retail (Hospital)',
        'PTC: Price to Consumer',
        'Demonstration record',
        'Sample data',
        'December',
        'January',
        'Monday',
      ].filter((s) => d.visibleText.includes(s));
      ok(english.length === 0, `${tag} no untranslated English P0 labels/months`, english.join(' | '));
      ok(/[\u0900-\u097F]/.test(d.priceHead.join(' ')) && /[\u0900-\u097F]/.test(d.stockHead.join(' ')), `${tag} table headers localized`);
    } else {
      ok(d.stockCaption.includes('Last updated') && d.stockCaption.includes('Next refresh'), `${tag} English stock caption wording`, d.stockCaption);
    }

    /* Date labels from the single data source. */
    const updated = isoToLong(META.stockUpdatedISO, lang);
    const next = isoToLong(META.stockNextISO, lang);
    const effective = isoToLong(META.priceEffectiveISO, lang);
    ok(d.text.includes(updated) && d.text.includes(next) && d.text.includes(effective), `${tag} localized dates from data`, `${updated} / ${next} / ${effective}`);
  });

  /* Desktop + mobile table presentation. */
  await runPool(
    [
      { w: 1440, mobile: false },
      { w: 390, mobile: true },
    ],
    2,
    async ({ w, mobile }) => {
      await withPage(url, { width: w, height: heightFor(w) }, async (page) => {
        const d = await page.evaluate(() => {
          const labels = [...document.querySelectorAll('[data-price-row] .cell-label')];
          const scroll = document.querySelector('[data-price-root] .table-scroll');
          const stockScroll = document.querySelector('[data-stock-root] .table-scroll');
          return {
            labelCount: labels.length,
            labelVisible: labels.filter((el) => {
              const cs = getComputedStyle(el);
              const r = el.getBoundingClientRect();
              return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0;
            }).length,
            theadVisible: (() => {
              const thead = document.querySelector('#price-table thead');
              if (!thead) return false;
              const r = thead.getBoundingClientRect();
              const s = getComputedStyle(thead);
              /* sr-only pattern: thead collapsed to a 1px clipped box */
              return r.width > 10 && r.height > 5 && s.overflow !== 'hidden';
            })(),
            priceScroll: scroll ? scroll.scrollWidth - scroll.clientWidth : 0,
            stockScroll: stockScroll ? stockScroll.scrollWidth - stockScroll.clientWidth : 0,
            rows: [...document.querySelectorAll('[data-price-row]')].slice(0, 2).map((tr) => getComputedStyle(tr).display),
          };
        });
        const tag2 = `tables-${lang}@${w}`;
        if (mobile) {
          ok(d.labelCount === 100 && d.labelVisible === 100, `${tag2} each of 100 value labels visible in DOM`, `${d.labelVisible}/${d.labelCount}`);
          ok(!d.theadVisible, `${tag2} visual thead hidden at mobile (sr-only)`);
          ok(d.priceScroll <= 1 && d.stockScroll <= 1, `${tag2} tables restack without horizontal scroll`, `price ${d.priceScroll}, stock ${d.stockScroll}`);
        } else {
          ok(d.theadVisible, `${tag2} price table headers visible`);
          ok(d.priceScroll <= 1, `${tag2} price table needs no horizontal scroll at 1440px`, `overflow ${d.priceScroll}px`);
        }
      });
    },
  );
}

async function firstViewportChecks() {
  section('First-viewport licence block (R2) — 390×844 and 1440×900, EN + HI');
  const tasks = [];
  for (const lang of ['en', 'hi']) for (const [w, h] of [[390, 844], [1440, 900]]) tasks.push({ lang, w, h });
  await runPool(tasks, 2, async ({ lang, w, h }) => {
    const tag = `fold-${lang}@${w}×${h}`;
    const url = new URL(`${lang === 'hi' ? 'hi/' : ''}pharmacy/`, baseUrl).href;
    await withPage(url, { width: w, height: h }, async (page) => {
      const d = await page.evaluate(() => {
        const rect = (el) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height, display: cs.display, visibility: cs.visibility };
        };
        const card = document.querySelector('.licence-card');
        return {
          vw: window.innerWidth,
          vh: window.innerHeight,
          card: rect(card),
          name: rect(document.querySelector('.licence-card__name')),
          holder: rect(document.querySelector('.licence-card__holder')),
          numbers: [...document.querySelectorAll('.licence-card .licence-no')].map(rect),
          address: rect(document.querySelector('.licence-card__addr')),
          labels: [...document.querySelectorAll('.licence-card .field-label')].map((el) => el.textContent.trim()),
        };
      });
      const inside = (r) => r && r.display !== 'none' && r.visibility !== 'hidden' && r.top >= 0 && r.left >= 0 && r.bottom <= d.vh && r.right <= d.vw && r.width > 0 && r.height > 0;
      ok(inside(d.card), `${tag} licence card fully inside first viewport`, JSON.stringify(d.card));
      ok(inside(d.name), `${tag} pharmacy name inside first viewport`, JSON.stringify(d.name));
      ok(inside(d.holder), `${tag} licence holder inside first viewport`, JSON.stringify(d.holder));
      ok(d.numbers.length === 3 && d.numbers.every(inside), `${tag} all 3 licence numbers inside first viewport`, JSON.stringify(d.numbers));
      ok(inside(d.address), `${tag} full address inside first viewport`, JSON.stringify(d.address));
    });
  });
}

async function staticDataChecks() {
  section('Data source sanity');
  ok(STOCK.length === EXPECTED.stock.total, 'data: 28 stock items', `got ${STOCK.length}`);
  ok(PRICES.length === EXPECTED.prices, 'data: 20 price rows', `got ${PRICES.length}`);
  ok(PHARMACISTS.length === EXPECTED.pharmacists, 'data: 2 pharmacists', `got ${PHARMACISTS.length}`);
  ok(
    STOCK.filter((s) => s.status === 'in').length === EXPECTED.stock.in &&
      STOCK.filter((s) => s.status === 'low').length === EXPECTED.stock.low &&
      STOCK.filter((s) => s.status === 'out').length === EXPECTED.stock.out,
    'data: stock status counts 20/6/2',
  );
  ok(new Set(PRICES.map((p) => p.brand)).size === PRICES.length, 'data: unique price brands');
  ok(new Set(STOCK.map((s) => s.name)).size === STOCK.length, 'data: unique stock names');
}

/* ------------------------------------------------------------------ */
/* Link and asset integrity                                            */
/* ------------------------------------------------------------------ */

async function integrityChecks() {
  section('Link, anchor and asset integrity');
  const htmlCache = new Map();
  const statusCache = new Map();

  async function getStatus(url) {
    if (!statusCache.has(url)) {
      statusCache.set(url, (async () => {
        const r = await fetch(url);
        return { status: r.status, len: (await r.arrayBuffer()).byteLength };
      })());
    }
    return statusCache.get(url);
  }
  async function getText(url) {
    if (!htmlCache.has(url)) {
      htmlCache.set(url, (async () => {
        const r = await fetch(url);
        return r.ok ? await r.text() : '';
      })());
    }
    return htmlCache.get(url);
  }
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const seenUrls = new Set();
  const problem = [];

  for (const pd of PAGES) {
    const url = pageUrl(pd);
    await withPage(url, { width: 1280, height: 900 }, async (page) => {
      const data = await page.evaluate(() => {
        const out = { links: [], resources: [], uses: [], ids: [...document.querySelectorAll('[id]')].map((e) => e.id) };
        document.querySelectorAll('a[href]').forEach((a) => {
          out.links.push({
            href: a.getAttribute('href'),
            text: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50),
            target: a.getAttribute('target') || '',
            rel: a.getAttribute('rel') || '',
            download: a.hasAttribute('download'),
          });
        });
        const pushSrcset = (el, v) => {
          v.split(',').forEach((part) => {
            const u = part.trim().split(/\s+/)[0];
            if (u) out.resources.push({ url: u, kind: el.tagName.toLowerCase() + '[srcset]' });
          });
        };
        document.querySelectorAll('link[href]').forEach((el) => {
          /* canonical/alternate/og links are metadata (absolute production URLs), not runtime requests */
          if (/^(canonical|alternate)$/.test(el.getAttribute('rel') || '')) return;
          out.resources.push({ url: el.getAttribute('href'), kind: `link[rel=${el.getAttribute('rel')}]` });
        });
        document.querySelectorAll('script[src]').forEach((el) => out.resources.push({ url: el.getAttribute('src'), kind: 'script' }));
        document.querySelectorAll('img[src]').forEach((el) => out.resources.push({ url: el.getAttribute('src'), kind: 'img' }));
        document.querySelectorAll('img[srcset], source[srcset]').forEach((el) => pushSrcset(el, el.getAttribute('srcset')));
        document.querySelectorAll('use').forEach((el) => {
          const h = el.getAttribute('href') || el.getAttribute('xlink:href') || '';
          if (h.startsWith('#')) out.uses.push(h.slice(1));
        });
        return out;
      });

      /* <use> references must exist in the same document. */
      const missingUses = [...new Set(data.uses.filter((id) => !data.ids.includes(id)))];
      ok(missingUses.length === 0, `links ${pd.name}: inline SVG <use> targets exist`, missingUses.join(', '));

      /* Resource refs (stylesheets, scripts, images, icons, preloads) must be same-origin 200. */
      for (const ref of data.resources) {
        const raw = (ref.url || '').trim();
        if (!raw || raw.startsWith('data:')) continue;
        let u;
        try {
          u = new URL(raw, url);
        } catch {
          problem.push(`${pd.name}: bad resource URL ${raw}`);
          continue;
        }
        if (u.origin !== siteOrigin) {
          problem.push(`${pd.name}: third-party resource ${ref.kind} → ${raw}`);
          continue;
        }
        const { status, len } = await getStatus(u.href);
        if (status !== 200 || len === 0) problem.push(`${pd.name}: resource ${u.pathname} → ${status} (${len} bytes)`);
        seenUrls.add(u.pathname);
      }

      /* Anchors. */
      for (const link of data.links) {
        const raw = (link.href || '').trim();
        if (!raw || raw === '#') continue;
        if (/^(mailto:|tel:|sms:|javascript:)/i.test(raw)) {
          if (raw.startsWith('tel:') && pd.kind === 'record') {
            /* checked elsewhere: tel:+91... must be present */
          }
          continue;
        }
        let u;
        try {
          u = new URL(raw, url);
        } catch {
          problem.push(`${pd.name}: bad link URL "${raw}"`);
          continue;
        }
        if (u.origin !== siteOrigin) {
          if (!/^https?:$/.test(u.protocol)) problem.push(`${pd.name}: unexpected external scheme ${raw}`);
          if (link.target === '_blank' && !/noopener/.test(link.rel)) problem.push(`${pd.name}: target=_blank without rel=noopener → ${raw}`);
          continue;
        }
        const clean = u.href.split('#')[0];
        const { status, len } = await getStatus(clean);
        if (status !== 200 || len === 0) problem.push(`${pd.name}: link "${raw}" ("${link.text}") → ${status}`);
        seenUrls.add(u.pathname);
        if (u.hash.length > 1) {
          const id = decodeURIComponent(u.hash.slice(1));
          if (clean === url.split('#')[0]) {
            if (!data.ids.includes(id)) problem.push(`${pd.name}: missing self anchor #${id} ("${raw}")`);
          } else {
            const html = await getText(clean);
            if (!new RegExp(`\\sid=["']${escapeRe(id)}["']`).test(html)) problem.push(`${pd.name}: missing anchor #${id} on ${u.pathname} ("${raw}")`);
          }
        }
      }
    });
  }
  ok(problem.length === 0, 'all internal links, anchors and resources resolve', problem.slice(0, 20).join(' ; '));
  ok(seenUrls.size >= 15, 'integrity crawl saw the site assets', `only ${seenUrls.size} unique URLs`);

  /* CSS url(...) references (fonts, images). */
  const cssProblems = [];
  {
    const cssUrl = localUrl('assets/css/site.css');
    const cssText = await getText(cssUrl);
    const cssOrigin = new URL(cssUrl);
    for (const m of cssText.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
      const raw = m[1].trim();
      if (raw.startsWith('data:')) continue;
      const u = new URL(raw, cssOrigin);
      if (u.origin !== siteOrigin) {
        cssProblems.push(`third-party CSS url(${raw})`);
        continue;
      }
      const { status, len } = await getStatus(u.href);
      if (status !== 200 || len === 0) cssProblems.push(`CSS url(${raw}) → ${status}`);
    }
    if (cssProblems.length === 0 && !/\.woff2/.test(cssText)) cssProblems.push('no font @font-face urls found');
  }
  ok(cssProblems.length === 0, 'CSS url() references resolve locally', cssProblems.join(' ; '));

  /* Deleted v1 assets must 404 and must not be referenced. */
  const oldPaths = ['assets/css/base.css', 'assets/js/data.js', 'assets/js/main.js', 'assets/js/app.js', 'build-poster.js'];
  for (const old of oldPaths) {
    const r = await fetch(localUrl(old));
    ok(r.status === 404, `deleted v1 path returns 404: ${old}`, `got ${r.status}`);
  }
  if (!isRemote) {
    const files = [
      'index.html',
      ...PAGES.map((p) => (p.path.endsWith('/') ? `${p.path}index.html` : p.path)),
      ...fs.readdirSync(path.join(ROOT, 'assets/css')).filter((f) => f.endsWith('.css')).map((f) => `assets/css/${f}`),
      ...fs.readdirSync(path.join(ROOT, 'assets/js')).filter((f) => f.endsWith('.js')).map((f) => `assets/js/${f}`),
    ];
    const stale = [];
    for (const rel of files) {
      const p = path.join(ROOT, rel);
      if (!fs.existsSync(p)) continue;
      const txt = fs.readFileSync(p, 'utf8');
      for (const old of oldPaths) if (txt.includes(old)) stale.push(`${rel} → ${old}`);
    }
    ok(stale.length === 0, 'no built page/script/stylesheet references deleted v1 assets', stale.join(' ; '));
  }

  /* sitemap.xml + robots.txt point at the canonical production URLs. */
  {
    const sm = await getText(localUrl('sitemap.xml'));
    const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const wanted = ['record', 'poster', 'order'].flatMap((k) => [absPageUrl(k, 'en'), absPageUrl(k, 'hi')]).sort();
    ok(JSON.stringify([...new Set(locs)].sort()) === JSON.stringify(wanted), 'sitemap lists the 6 canonical page URLs', `${locs.length} locs`);
    ok((sm.match(/hreflang="en-IN"/g) || []).length === 6 && (sm.match(/hreflang="hi"/g) || []).length === 6 && (sm.match(/hreflang="x-default"/g) || []).length === 6, 'sitemap has en-IN/hi/x-default alternates for all 3 pages');
    const robots = await getText(localUrl('robots.txt'));
    ok(robots.includes(`Sitemap: ${SITE.origin}${SITE.basePath}/sitemap.xml`), 'robots.txt points at the canonical sitemap', robots.trim());
    if (!isRemote) ok(fs.existsSync(path.join(ROOT, '.nojekyll')), '.nojekyll present in repo root');
  }

  /* No old v1 brand/agency wording anywhere in the served pages (local + live). */
  {
    const legacy = [
      /\bAushadh\b/i,
      /build this for your/i,
      /\benquiry form\b/i,
      /\bshowcase\b/i,
      /\bservice pricing\b/i,
    ];
    const found = [];
    const targets = [{ name: 'root', url: localUrl('') }, ...PAGES.map((pd) => ({ name: pd.name, url: pageUrl(pd) }))];
    for (const target of targets) {
      const html = await getText(target.url);
      if (!html) {
        found.push(`${target.name}: could not read page`);
        continue;
      }
      for (const re of legacy) {
        const m = html.match(re);
        if (m) found.push(`${target.name}: “${m[0]}”`);
      }
    }
    ok(found.length === 0, 'no old v1 brand/agency wording on any page', found.slice(0, 8).join(' ; '));
  }

  /* No third-party runtime references in the built HTML/CSS. */
  if (!isRemote) {
    const bad = [];
    const pages = ['index.html', ...PAGES.map((p) => (p.path.endsWith('/') ? `${p.path}index.html` : p.path))];
    for (const rel of pages) {
      const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      for (const m of txt.matchAll(/<(?:script|img|iframe|link)\b[^>]*\b(?:src|href)="((?:https?:)?\/\/[^"]+)"/g)) {
        const tag = m[0].slice(0, 60);
        /* canonical/alternate/og links are metadata, not runtime requests */
        if (/rel="(?:canonical|alternate)"/.test(m[0]) || /property="og:/.test(m[0])) continue;
        bad.push(`${rel}: ${tag}… → ${m[1]}`);
      }
    }
    const css = fs.readFileSync(path.join(ROOT, 'assets/css/site.css'), 'utf8');
    for (const m of css.matchAll(/(?:@import\s+|url\(\s*['"]?)((?:https?:)?\/\/[^'")\s;]+)/g)) bad.push(`site.css → ${m[1]}`);
    ok(bad.length === 0, 'no third-party script/style/image URLs in built pages or CSS', bad.slice(0, 8).join(' ; '));
  }
}

/* ------------------------------------------------------------------ */
/* Interactions                                                        */
/* ------------------------------------------------------------------ */

async function interactionChecks() {
  section('Interactions — mobile menu (keyboard + pointer, 1080/1024/390, hidden at 1081/1440)');
  for (const w of [1080, 1024, 390]) {
    const tag = `menu@${w}`;
    await withPage(localUrl('pharmacy/'), { width: w, height: 900 }, async (page) => {
      const toggle = page.locator('[data-nav-toggle]');
      const menu = page.locator('#mobile-menu');
      ok(await toggle.isVisible(), `${tag} toggle visible`);
      ok(!(await page.locator('.site-nav').isVisible()), `${tag} desktop nav hidden`);

      await toggle.focus();
      await page.keyboard.press('Enter');
      ok((await toggle.getAttribute('aria-expanded')) === 'true', `${tag} keyboard Enter opens`);
      ok(await menu.isVisible(), `${tag} menu shown after open`);

      await page.keyboard.press('Escape');
      ok((await toggle.getAttribute('aria-expanded')) === 'false', `${tag} Escape closes (aria-expanded=false)`);
      ok(!(await menu.isVisible()), `${tag} menu hidden after Escape`);
      ok(await page.evaluate(() => document.activeElement?.hasAttribute('data-nav-toggle')), `${tag} focus returns to toggle after Escape`);

      await toggle.click();
      ok(await menu.isVisible(), `${tag} click opens`);
      await menu.locator('a').first().click();
      await page.waitForTimeout(400);
      ok((await toggle.getAttribute('aria-expanded')) === 'false', `${tag} link click closes menu`);
      ok(!(await menu.isVisible()), `${tag} menu hidden after link click`);
      ok(await page.evaluate(() => location.hash.length > 1 || location.pathname.endsWith('/')), `${tag} menu link navigated`, page.url());

      await toggle.click();
      ok(await menu.isVisible(), `${tag} reopens for outside click`);
      await page.mouse.click(Math.round(w / 2), 760);
      await page.waitForTimeout(150);
      ok((await toggle.getAttribute('aria-expanded')) === 'false' && !(await menu.isVisible()), `${tag} outside click closes menu`);
    });
  }
  for (const w of [1081, 1440]) {
    await withPage(localUrl('pharmacy/'), { width: w, height: 900 }, async (page) => {
      ok(!(await page.locator('[data-nav-toggle]').isVisible()), `menu@${w} toggle hidden`);
      ok(await page.locator('.site-nav').isVisible(), `menu@${w} desktop nav visible`);
    });
  }

  section('Interactions — stock/price search, filters, empty state, clear, Escape');
  const stockCounts = { all: EXPECTED.stock.total, ...Object.fromEntries(Object.entries(EXPECTED.stock)) };
  delete stockCounts.total;
  for (const lang of ['en', 'hi']) {
    const T = I18N[lang];
    const tag = `filters-${lang}`;
    const url = new URL(`${lang === 'hi' ? 'hi/' : ''}pharmacy/`, baseUrl).href;
    await withPage(url, { width: 1280, height: 900 }, async (page) => {
      const visibleStock = () => page.locator('[data-stock-row]:visible').count();
      const visiblePrice = () => page.locator('[data-price-row]:visible').count();
      const stockCountText = async () => (await page.locator('[data-stock-count]').innerText()).replace(/\s+/g, ' ').trim();
      const priceCountText = async () => (await page.locator('[data-price-count]').innerText()).replace(/\s+/g, ' ').trim();
      const sc = (shown) => fill(T.stock.countTemplate, { shown, total: EXPECTED.stock.total });
      const pc = (shown) => fill(T.price.countTemplate, { shown, total: EXPECTED.prices });

      ok(await page.locator('[data-stock-tools]').isVisible(), `${tag} stock toolbar visible with JS`);
      ok((await visibleStock()) === EXPECTED.stock.total, `${tag} initial 28 stock rows visible`, `got ${await visibleStock()}`);
      ok((await stockCountText()) === sc(EXPECTED.stock.total), `${tag} initial stock count label`, await stockCountText());
      ok((await visiblePrice()) === EXPECTED.prices, `${tag} initial 20 price rows visible`, `got ${await visiblePrice()}`);
      ok((await priceCountText()) === pc(EXPECTED.prices), `${tag} initial price count label`, await priceCountText());

      for (const status of ['low', 'out', 'in', 'all']) {
        await page.locator(`[data-stock-status="${status}"]`).click();
        const want = status === 'all' ? EXPECTED.stock.total : stockCounts[status];
        ok((await visibleStock()) === want, `${tag} status filter "${status}" → ${want} rows`, `got ${await visibleStock()}`);
        ok((await stockCountText()) === sc(want), `${tag} status filter "${status}" count label`, await stockCountText());
        ok((await page.locator(`[data-stock-status="${status}"]`).getAttribute('aria-pressed')) === 'true', `${tag} status filter "${status}" aria-pressed=true`);
      }

      /* Combined filter + empty state + transparent clear. */
      await page.locator('[data-stock-status="in"]').click();
      await page.locator('[data-stock-search]').fill('zzzz');
      ok((await visibleStock()) === 0, `${tag} no-match search → 0 rows`, `got ${await visibleStock()}`);
      ok(await page.locator('[data-stock-empty]').isVisible(), `${tag} stock empty state visible`);
      ok((await page.locator('[data-stock-empty]').innerText()).includes(T.stock.emptyTitle), `${tag} stock empty title localized`, (await page.locator('[data-stock-empty]').innerText()).slice(0, 80));
      ok((await stockCountText()) === sc(0), `${tag} empty stock count label`, await stockCountText());
      ok(!(await page.locator('#stock-table').isVisible()), `${tag} stock table hidden when empty`);
      await page.locator('[data-stock-clear]:visible').first().click();
      ok((await visibleStock()) === EXPECTED.stock.total, `${tag} clear restores 28 stock rows`, `got ${await visibleStock()}`);
      ok((await page.locator('[data-stock-search]').inputValue()) === '', `${tag} clear empties stock search input`);
      ok((await stockCountText()) === sc(EXPECTED.stock.total), `${tag} clear restores stock count label`, await stockCountText());
      ok(await page.evaluate(() => document.activeElement?.hasAttribute('data-stock-search')), `${tag} clear returns focus to stock search`);

      /* Queries computed from the data source, not from the DOM. */
      await page.locator('[data-stock-search]').fill('paracetamol');
      const wantPara = STOCK.filter((s) => s.name.toLowerCase().includes('paracetamol')).length;
      ok((await visibleStock()) === wantPara, `${tag} stock search "paracetamol" → ${wantPara}`, `got ${await visibleStock()}`);
      await page.locator('[data-stock-search]').fill('strip');
      const wantStrip = STOCK.filter((s) => `${s.name} ${s.form.en}`.toLowerCase().includes('strip')).length;
      ok((await visibleStock()) === wantStrip, `${tag} stock search "strip" → ${wantStrip}`, `got ${await visibleStock()}`);
      await page.locator('[data-stock-search]').press('Escape');
      ok((await visibleStock()) === EXPECTED.stock.total && (await page.locator('[data-stock-search]').inputValue()) === '', `${tag} Escape clears stock search`);

      /* Price search. */
      await page.locator('[data-price-search]').fill('arogya');
      const wantArogya = PRICES.filter((p) => `${p.manufacturer} ${p.brand} ${p.generic}`.toLowerCase().includes('arogya')).length;
      ok((await visiblePrice()) === wantArogya, `${tag} price search "arogya" → ${wantArogya}`, `got ${await visiblePrice()}`);
      ok((await priceCountText()) === pc(wantArogya), `${tag} price search count label`, await priceCountText());
      await page.locator('[data-price-search]').fill('zzzz');
      ok((await visiblePrice()) === 0, `${tag} no-match price search → 0 rows`, `got ${await visiblePrice()}`);
      ok(await page.locator('[data-price-empty]').isVisible(), `${tag} price empty state visible`);
      ok((await page.locator('[data-price-empty]').innerText()).includes(T.price.emptyTitle), `${tag} price empty title localized`, (await page.locator('[data-price-empty]').innerText()).slice(0, 80));
      ok((await priceCountText()) === pc(0), `${tag} empty price count label`, await priceCountText());
      await page.locator('[data-price-clear]:visible').first().click();
      ok((await visiblePrice()) === EXPECTED.prices, `${tag} clear restores 20 price rows`, `got ${await visiblePrice()}`);
      ok((await page.locator('[data-price-search]').inputValue()) === '', `${tag} clear empties price search input`);
      ok((await priceCountText()) === pc(EXPECTED.prices), `${tag} clear restores price count label`, await priceCountText());
      ok(await page.evaluate(() => document.activeElement?.hasAttribute('data-price-search')), `${tag} clear returns focus to price search`);
      await page.locator('[data-price-search]').fill('inhaler');
      const wantInhaler = PRICES.filter((p) => `${p.manufacturer} ${p.brand} ${p.generic}`.toLowerCase().includes('inhaler')).length;
      ok((await visiblePrice()) === wantInhaler, `${tag} price search "inhaler" → ${wantInhaler}`, `got ${await visiblePrice()}`);
      await page.locator('[data-price-search]').press('Escape');
      ok((await visiblePrice()) === EXPECTED.prices && (await page.locator('[data-price-search]').inputValue()) === '', `${tag} Escape clears price search`);
    });
  }

  section('Interactions — language switch keeps page + hash, print buttons, tabs/forms');
  const switchCases = [
    ['pharmacy/#price-list', 'hi', 'hi/pharmacy/#price-list'],
    ['hi/order/#direction-3', 'en', 'order/#direction-3'],
    ['poster/#main', 'hi', 'hi/poster/#main'],
    ['hi/pharmacy/#stock', 'en', 'pharmacy/#stock'],
  ];
  for (const [from, toLang, want] of switchCases) {
    const tag = `lang-switch ${from} → ${toLang}`;
    await withPage(localUrl(from), { width: 1280, height: 900 }, async (page) => {
      const link = page.locator(`.lang-switch a[hreflang="${toLang === 'hi' ? 'hi' : 'en-IN'}"]`).first();
      await link.click();
      await page.waitForLoadState('load');
      await page.waitForTimeout(150);
      const got = page.url();
      ok(got === localUrl(want), `${tag} target URL keeps hash`, `got ${got}`);
      const hash = new URL(got).hash.slice(1);
      ok(await page.evaluate((id) => Boolean(document.getElementById(id)), hash), `${tag} hash target exists`);
      const cur = await page.locator('.lang-switch__link[aria-current="true"]').first().getAttribute('hreflang');
      ok(cur === (toLang === 'hi' ? 'hi' : 'en-IN'), `${tag} active language marked`, `got ${cur}`);
    });
  }

  /* Root redirect preserves hash into the record URL. */
  await withPage(localUrl('#price-list'), { width: 1280, height: 900 }, async (page) => {
    await page.waitForTimeout(250);
    ok(page.url() === localUrl('pharmacy/#price-list'), 'root redirect keeps hash → /pharmacy/#price-list', page.url());
  });

  for (const pd of PAGES.filter((p) => p.kind === 'poster' || p.kind === 'order')) {
    await withPage(pageUrl(pd), { width: 1280, height: 900 }, async (page) => {
      await page.evaluate(() => {
        window.__printCalls = 0;
        window.print = () => {
          window.__printCalls += 1;
        };
      });
      const buttons = page.locator('[data-print]');
      const n = await buttons.count();
      ok(n >= 1, `print ${pd.name}: has [data-print] button(s)`, `got ${n}`);
      for (let i = 0; i < n; i += 1) await buttons.nth(i).click();
      const calls = await page.evaluate(() => window.__printCalls);
      ok(calls === n, `print ${pd.name}: [data-print] calls window.print`, `calls=${calls} buttons=${n}`);
    });
  }
  for (const pd of PAGES.filter((p) => p.kind === 'record')) {
    await withPage(pageUrl(pd), { width: 1280, height: 900 }, async (page) => {
      ok((await page.locator('[role="tab"]').count()) === 0, `tabs ${pd.name}: no unfinished tab widgets`);
      ok((await page.locator('form').count()) === 0, `forms ${pd.name}: no data-collecting form`);
    });
  }

  section('Interactions — skip link, focus visibility, order TOC anchors below sticky header');
  await withPage(localUrl('pharmacy/'), { width: 1280, height: 900 }, async (page) => {
    const before = await page.evaluate(() => document.activeElement === document.body);
    ok(before, 'skip link: focus starts on body');
    await page.keyboard.press('Tab');
    await page.waitForTimeout(300); /* skip link slides in over 160ms */
    const first = await page.evaluate(() => {
      const el = document.activeElement;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { cls: typeof el.className === 'string' ? el.className : '', top: r.top, left: r.left, w: r.width, h: r.height, outline: cs.outlineStyle, href: el.getAttribute('href') };
    });
    ok(first.cls.includes('skip-link') && first.href === '#main', 'skip link is the first Tab stop', JSON.stringify(first));
    ok(first.top >= 0 && first.left >= 0 && first.w > 0 && first.h > 0, 'skip link becomes visible on focus', JSON.stringify(first));
    ok(first.outline !== 'none', 'skip link shows a focus outline', JSON.stringify(first));
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
    ok((await page.evaluate(() => location.hash)) === '#main', 'skip link Enter sets #main', await page.evaluate(() => location.hash));
    const mainTop = await page.evaluate(() => document.getElementById('main').getBoundingClientRect().top);
    ok(mainTop >= 0 && mainTop < 250, 'skip link scrolls main into view', `main top ${mainTop}`);
  });

  for (const lang of ['en', 'hi']) {
    const url = localUrl(`${lang === 'hi' ? 'hi/' : ''}order/`);
    await withPage(url, { width: 1280, height: 900 }, async (page) => {
      const tag = `order-anchors-${lang}`;
      const links = page.locator('.toc__link');
      const n = await links.count();
      ok(n === 7, `${tag} TOC has 7 links`, `got ${n}`);
      for (let i = 0; i < n; i += 1) {
        const href = await links.nth(i).getAttribute('href');
        await links.nth(i).click();
        await page.waitForTimeout(700);
        const res = await page.evaluate((h) => {
          const el = document.getElementById(h.slice(1));
          const header = document.querySelector('[data-header]');
          if (!el) return { missing: true };
          const r = el.getBoundingClientRect();
          const hr = header ? header.getBoundingClientRect() : { bottom: 0 };
          const cs = getComputedStyle(el);
          return { top: r.top, headerBottom: hr.bottom, scrollMargin: cs.scrollMarginTop, hash: location.hash };
        }, href);
        ok(!res.missing, `${tag} target exists for ${href}`);
        if (!res.missing) {
          ok(res.hash === href, `${tag} ${href} updates the hash`, res.hash);
          ok(res.scrollMargin !== '0px', `${tag} ${href} has scroll-margin-top`, res.scrollMargin);
          ok(res.top >= res.headerBottom - 2 && res.top <= res.headerBottom + 90, `${tag} ${href} lands below the sticky header`, `top=${Math.round(res.top)} headerBottom=${Math.round(res.headerBottom)}`);
        }
      }
    });
  }
  /* Direct deep-link load. */
  await withPage(localUrl('order/#dpco-25'), { width: 390, height: 844 }, async (page) => {
    await page.waitForTimeout(300);
    const res = await page.evaluate(() => {
      const el = document.getElementById('dpco-25');
      const header = document.querySelector('[data-header]');
      const r = el.getBoundingClientRect();
      const hr = header.getBoundingClientRect();
      return { top: r.top, headerBottom: hr.bottom, margin: getComputedStyle(el).scrollMarginTop };
    });
    ok(res.top >= res.headerBottom - 2 && res.top <= 260 && res.margin !== '0px', 'deep link /order/#dpco-25 scrolls below sticky header', JSON.stringify(res));
  });
}

/* ------------------------------------------------------------------ */
/* Reduced motion, no-JS                                              */
/* ------------------------------------------------------------------ */

async function preferenceChecks() {
  section('Reduced motion — reveals and transitions disabled');
  for (const lang of ['en', 'hi']) {
    const url = localUrl(`${lang === 'hi' ? 'hi/' : ''}pharmacy/`);
    await withPage(url, { width: 1280, height: 900, reducedMotion: 'reduce' }, async (page) => {
      await page.waitForTimeout(250);
      const d = await page.evaluate(() => {
        const els = [...document.querySelectorAll('.reveal')];
        return {
          total: els.length,
          notVisible: els.filter((el) => getComputedStyle(el).opacity !== '1' || getComputedStyle(el).transform !== 'none').length,
        };
      });
      ok(d.total > 0, `reduced-motion (${lang}): page has reveal blocks`, `got ${d.total}`);
      ok(d.notVisible === 0, `reduced-motion (${lang}): every reveal is fully visible`, `${d.notVisible}/${d.total} not visible`);
    });
  }

  section('No-JS — full stock + price lists and noscript notice');
  for (const lang of ['en', 'hi']) {
    const T = I18N[lang];
    const url = localUrl(`${lang === 'hi' ? 'hi/' : ''}pharmacy/`);
    await withPage(url, { width: 1280, height: 900, javaScriptEnabled: false }, async (page) => {
      const tag = `nojs-${lang}`;
      const d = await page.evaluate(() => {
        const vis = (el) => {
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return cs.display !== 'none' && cs.visibility !== 'hidden' && !el.hidden && r.width > 0 && r.height > 0;
        };
        const stockRows = [...document.querySelectorAll('[data-stock-row]')];
        const priceRows = [...document.querySelectorAll('[data-price-row]')];
        const noscript = [...document.querySelectorAll('noscript')].map((n) => n.textContent.replace(/\s+/g, ' ').trim());
        return {
          stock: stockRows.length,
          stockVisible: stockRows.filter(vis).length,
          price: priceRows.length,
          priceVisible: priceRows.filter(vis).length,
          revealsHidden: [...document.querySelectorAll('.reveal')].filter((el) => getComputedStyle(el).opacity !== '1').length,
          noscript: noscript.join(' '),
          toolsHidden: [...document.querySelectorAll('[data-stock-tools], [data-price-tools]')].map((el) => getComputedStyle(el).display),
          htmlClass: document.documentElement.className,
        };
      });
      ok(d.htmlClass === 'no-js', `${tag} html keeps .no-js`, d.htmlClass);
      ok(d.stock === EXPECTED.stock.total && d.stockVisible === EXPECTED.stock.total, `${tag} all 28 stock rows visible`, JSON.stringify({ total: d.stock, visible: d.stockVisible }));
      ok(d.price === EXPECTED.prices && d.priceVisible === EXPECTED.prices, `${tag} all 20 price rows visible`, JSON.stringify({ total: d.price, visible: d.priceVisible }));
      ok(d.revealsHidden === 0, `${tag} no content hidden without JS`, `${d.revealsHidden} hidden`);
      ok(d.noscript.includes(T.stock.noScript), `${tag} noscript notice localized + present`, d.noscript.slice(0, 120));
      ok(d.toolsHidden.every((x) => x === 'none'), `${tag} search toolbars hidden without JS`, d.toolsHidden.join(','));
    });
  }
}

/* ------------------------------------------------------------------ */
/* Accessibility — axe                                                 */
/* ------------------------------------------------------------------ */

async function axeChecks() {
  section('Accessibility — axe-core (WCAG 2 A/AA + best-practice)');
  const tasks = [];
  for (const pd of PAGES) {
    const widths = pd.kind === 'record' ? [1440, 1024, 768, 390, 320] : [1440, 390];
    for (const w of widths) tasks.push({ pd, w });
  }
  await runPool(tasks, 2, async ({ pd, w }) => {
    const tag = `axe ${pd.name}@${w}`;
    let context;
    try {
      const opened = await openPage({ url: pageUrl(pd), width: w, height: heightFor(w) });
      context = opened.context;
      const { page } = opened;
      await page.goto(pageUrl(pd), { waitUntil: 'load', timeout: 30000 });
      await settle(page);
      /* Show every reveal block at its final colour instead of waiting on
         IntersectionObserver; contrast is only meaningful on final colours. */
      await page.addStyleTag({ content: '.reveal{opacity:1!important;transform:none!important;transition:none!important;animation:none!important} *{transition:none!important;animation:none!important}' });
      await page.waitForTimeout(150);
      await page.addScriptTag({ content: axeSource });
      const res = await page.evaluate(async () => {
        const r = await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
        });
        return {
          violations: r.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            nodes: v.nodes.slice(0, 5).map((n) => `${n.target.join(' ')} :: ${(n.failureSummary || '').replace(/\s+/g, ' ').slice(0, 180)}`),
          })),
          incomplete: r.incomplete.length,
          passes: r.passes.length,
        };
      });
      ok(
        res.violations.length === 0,
        `${tag} zero axe violations`,
        res.violations.map((v) => `[${v.impact}] ${v.id}: ${v.nodes.join(' ; ')}`).join(' || '),
      );
      ok(res.passes > 0, `${tag} axe evaluated rules`, `passes=${res.passes} incomplete=${res.incomplete}`);
    } catch (e) {
      ok(false, `${tag} axe run completed`, e.message);
    } finally {
      if (context) await context.close();
    }
  });
}

/* ------------------------------------------------------------------ */
/* Print emulation, artifacts, screenshots                             */
/* ------------------------------------------------------------------ */

async function printChecks() {
  section('Print emulation — poster (1 A4 sheet, chrome hidden) + order (clean transcript, margin boxes)');

  for (const lang of ['en', 'hi']) {
    const url = localUrl(`${lang === 'hi' ? 'hi/' : ''}poster/`);
    const tag = `print-poster-${lang}`;
    let context;
    try {
      const opened = await openPage({ url, width: 1280, height: 900 });
      context = opened.context;
      const { page } = opened;
      await page.goto(url, { waitUntil: 'load' });
      await settle(page);
      await page.waitForTimeout(250);
      await page.emulateMedia({ media: 'print' });
      await page.waitForTimeout(150);
      const d = await page.evaluate(() => {
        const hidden = ['.site-header', '.poster-bar', '.poster-after', '.site-footer', '.skip-link'];
        const displays = Object.fromEntries(hidden.map((s) => [s, document.querySelector(s) ? getComputedStyle(document.querySelector(s)).display : 'missing']));
        const sheet = document.querySelector('[data-poster-sheet]');
        const r = sheet.getBoundingClientRect();
        const cs = getComputedStyle(sheet);
        return {
          displays,
          sheet: { width: r.width, height: r.height, transform: cs.transform, boxShadow: cs.boxShadow, breakInside: cs.breakInside },
          bodyBg: getComputedStyle(document.body).backgroundColor,
          page: cs.page,
        };
      });
      ok(Object.values(d.displays).every((x) => x === 'none'), `${tag} screen chrome/toolbar hidden in print`, JSON.stringify(d.displays));
      ok(d.sheet.width >= 792 && d.sheet.width <= 795, `${tag} poster sheet prints at 210mm (≈794px)`, `width=${d.sheet.width}`);
      ok(d.sheet.height >= 1120 && d.sheet.height <= 1125, `${tag} poster sheet prints at 297mm (≈1122px)`, `height=${d.sheet.height}`);
      ok(d.sheet.transform === 'none', `${tag} no scaling transform in print`, d.sheet.transform);
      ok(d.sheet.breakInside === 'avoid', `${tag} poster break-inside avoid`, d.sheet.breakInside);
      const pdfPath = path.join(ARTIFACTS, `poster-print-${lang}.pdf`);
      await page.pdf({ path: pdfPath, preferCSSPageSize: true, printBackground: true });
      ok(fs.existsSync(pdfPath) && fs.statSync(pdfPath).size > 50000, `${tag} print PDF generated`, `${fs.existsSync(pdfPath) ? fs.statSync(pdfPath).size : 0} bytes`);
    } catch (e) {
      ok(false, `${tag} print emulation completed`, e.message);
    } finally {
      if (context) await context.close();
    }
  }

  for (const lang of ['en', 'hi']) {
    const url = localUrl(`${lang === 'hi' ? 'hi/' : ''}order/`);
    const tag = `print-order-${lang}`;
    let context;
    try {
      /* Use a mobile viewport so table stacking rules would leak into print if
         they were not wrapped in @media screen. */
      const opened = await openPage({ url, width: 390, height: 844 });
      context = opened.context;
      const { page } = opened;
      await page.goto(url, { waitUntil: 'load' });
      await settle(page);
      await page.emulateMedia({ media: 'print' });
      await page.waitForTimeout(150);
      const d = await page.evaluate(() => {
        const disp = (sel) => (document.querySelector(sel) ? getComputedStyle(document.querySelector(sel)).display : 'missing');
        const tbody = document.querySelector('.order-format tbody');
        const tr = document.querySelector('.order-format tbody tr');
        const td = document.querySelector('.order-format tbody td');
        const thead = document.querySelector('.order-format thead');
        const wrap = document.querySelector('.order-format-wrap');
        const doc = document.querySelector('article.order-doc');
        return {
          chrome: { header: disp('.site-header'), hero: disp('.order-hero'), aside: disp('.order-aside'), footer: disp('.site-footer'), mapping: disp('.order-mapping'), langNote: disp('.order-lang-note'), skip: disp('.skip-link') },
          docVisible: doc ? getComputedStyle(doc).display : 'missing',
          tbody: tbody ? getComputedStyle(tbody).display : 'missing',
          tr: tr ? getComputedStyle(tr).display : 'missing',
          td: td ? getComputedStyle(td).display : 'missing',
          thead: thead ? getComputedStyle(thead).display : 'missing',
          wrapOverflow: wrap ? getComputedStyle(wrap).overflowX : 'missing',
          formatMinWidth: document.querySelector('.order-format') ? getComputedStyle(document.querySelector('.order-format')).minWidth : 'missing',
          directionBreak: document.querySelector('.order-direction') ? getComputedStyle(document.querySelector('.order-direction')).breakInside : 'missing',
          directionBadge: document.querySelector('.order-direction') ? getComputedStyle(document.querySelector('.order-direction'), '::before').content : 'missing',
          badgeColorAdjust: document.querySelector('.order-direction') ? getComputedStyle(document.querySelector('.order-direction'), '::before').printColorAdjust : 'missing',
        };
      });
      ok(Object.values(d.chrome).every((x) => x === 'none'), `${tag} site chrome, hero, aside, mapping hidden in print`, JSON.stringify(d.chrome));
      ok(d.docVisible !== 'none' && d.docVisible !== 'missing', `${tag} transcript visible in print`, d.docVisible);
      ok(d.tbody === 'table-row-group' && d.tr === 'table-row' && d.td === 'table-cell' && d.thead === 'table-header-group', `${tag} price-format table is a real table in print (mobile stacking does not leak)`, JSON.stringify({ tbody: d.tbody, tr: d.tr, td: d.td, thead: d.thead }));
      ok(d.wrapOverflow === 'visible', `${tag} price-format wrapper not clipped/scrolling in print`, d.wrapOverflow);
      ok(d.directionBreak === 'avoid', `${tag} directions avoid breaking across pages`, d.directionBreak);
      ok(d.directionBadge !== 'none' && d.directionBadge !== 'missing', `${tag} direction number badge present in print`, `${d.directionBadge} / ${d.badgeColorAdjust}`);
      const pdfPath = path.join(ARTIFACTS, `order-${lang}.pdf`);
      await page.pdf({ path: pdfPath, preferCSSPageSize: true, printBackground: true });
      ok(fs.existsSync(pdfPath) && fs.statSync(pdfPath).size > 50000, `${tag} print PDF generated`, `${fs.existsSync(pdfPath) ? fs.statSync(pdfPath).size : 0} bytes`);
    } catch (e) {
      ok(false, `${tag} print emulation completed`, e.message);
    } finally {
      if (context) await context.close();
    }
  }
}

async function screenshotChecks() {
  section('Screenshots — desktop 1440×900 + mobile 390×844 (hero, stock, price list, poster, footer)');
  const save = async (page, file) => {
    const p = path.join(SCREEN_DIR, file);
    await page.screenshot({ path: p });
    ok(fs.existsSync(p) && fs.statSync(p).size > 8000, `screenshot ${file}`, `${fs.existsSync(p) ? fs.statSync(p).size : 0} bytes`);
  };
  for (const lang of ['en', 'hi']) {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const url = localUrl(`${lang === 'hi' ? 'hi/' : ''}pharmacy/`);
      let context;
      try {
        const opened = await openPage({ url, width: w, height: h });
        context = opened.context;
        const { page } = opened;
        await page.goto(url, { waitUntil: 'load' });
        await settle(page);
        await page.evaluate(() => document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible')));
        await page.waitForTimeout(650);
        await save(page, `${lang}-record-${w}-top.png`);
        for (const [name, sel] of [['stock', '#stock'], ['price', '#price-list'], ['poster', '#poster'], ['corrections', '#corrections'], ['footer', 'footer.site-footer']]) {
          const loc = page.locator(sel).first();
          if ((await loc.count()) === 0) continue;
          await loc.scrollIntoViewIfNeeded();
          await page.waitForTimeout(250);
          const p = path.join(SCREEN_DIR, `${lang}-record-${w}-${name}.png`);
          await loc.screenshot({ path: p }).catch(() => {});
          ok(fs.existsSync(p) && fs.statSync(p).size > 4000, `screenshot ${lang}-record-${w}-${name}.png`);
        }
      } catch (e) {
        ok(false, `screens record-${lang}@${w} completed`, e.message);
      } finally {
        if (context) await context.close();
      }
    }
  }
  for (const lang of ['en', 'hi']) {
    for (const [w, h] of [[1440, 1000], [390, 844]]) {
      const url = localUrl(`${lang === 'hi' ? 'hi/' : ''}poster/`);
      let context;
      try {
        const opened = await openPage({ url, width: w, height: h });
        context = opened.context;
        const { page } = opened;
        await page.goto(url, { waitUntil: 'load' });
        await settle(page);
        await page.waitForTimeout(350);
        await save(page, `${lang}-poster-${w}-top.png`);
      } catch (e) {
        ok(false, `screens poster-${lang}@${w} completed`, e.message);
      } finally {
        if (context) await context.close();
      }
    }
    /* High-resolution render of the poster sheet for QR decoding in check_assets.py */
    const url = localUrl(`${lang === 'hi' ? 'hi/' : ''}poster/`);
    let context;
    try {
      const opened = await openPage({ url, width: 1440, height: 1000, deviceScaleFactor: 2 });
      context = opened.context;
      const { page } = opened;
      await page.goto(url, { waitUntil: 'load' });
      await settle(page);
      await page.waitForTimeout(350);
      const sheet = page.locator('[data-poster-sheet]').first();
      const box = await sheet.boundingBox();
      const p = path.join(ARTIFACTS, `poster-render-${lang}.png`);
      await sheet.screenshot({ path: p });
      ok(Boolean(box) && fs.existsSync(p) && fs.statSync(p).size > 50000, `poster render ${lang} captured for QR decode`, `${fs.existsSync(p) ? fs.statSync(p).size : 0} bytes, box ${Math.round(box?.width || 0)}×${Math.round(box?.height || 0)}`);
    } catch (e) {
      ok(false, `poster render ${lang} captured`, e.message);
    } finally {
      if (context) await context.close();
    }
  }
  for (const lang of ['en', 'hi']) {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const url = localUrl(`${lang === 'hi' ? 'hi/' : ''}order/`);
      let context;
      try {
        const opened = await openPage({ url, width: w, height: h });
        context = opened.context;
        const { page } = opened;
        await page.goto(url, { waitUntil: 'load' });
        await settle(page);
        await page.waitForTimeout(200);
        await save(page, `${lang}-order-${w}-top.png`);
      } catch (e) {
        ok(false, `screens order-${lang}@${w} completed`, e.message);
      } finally {
        if (context) await context.close();
      }
    }
  }
}

/* ------------------------------------------------------------------ */
/* Run                                                                 */
/* ------------------------------------------------------------------ */

const startedAt = new Date();
console.log(`design2 QA — ${isRemote ? `remote ${baseUrl}` : `local server ${baseUrl}`}`);
console.log(`Viewports: ${WIDTHS.join(', ')}px | Pages: ${PAGES.map((p) => p.name).join(', ')} + root redirect`);

browser = await chromium.launch();
try {
  await responsiveMatrix();
  section('P0 content, stock/price data, localized labels');
  await staticDataChecks();
  await recordChecks('en');
  await recordChecks('hi');
  await firstViewportChecks();
  await integrityChecks();
  await interactionChecks();
  await preferenceChecks();
  await axeChecks();
  await printChecks();
  await screenshotChecks();
} catch (e) {
  ok(false, 'QA run did not crash', e.stack || e.message);
} finally {
  await browser.close();
  if (serverHandle) await new Promise((resolve) => serverHandle.server.close(resolve));
}

const report = {
  baseUrl,
  remote: isRemote,
  startedAt: startedAt.toISOString(),
  finishedAt: new Date().toISOString(),
  passed: passCount,
  failed: failures.length,
  failures,
  artifacts: ARTIFACTS,
};
fs.mkdirSync(ARTIFACTS, { recursive: true });
fs.writeFileSync(path.join(ARTIFACTS, 'qa-report.json'), JSON.stringify(report, null, 2) + '\n');

console.log('\n============================================================');
if (failures.length === 0) {
  console.log(`PASS — ${passCount} checks passed, 0 failed`);
  console.log(`Report: ${path.relative(ROOT, path.join(ARTIFACTS, 'qa-report.json'))}`);
} else {
  console.log(`FAIL — ${passCount} passed, ${failures.length} failed`);
  console.log(`Report: ${path.relative(ROOT, path.join(ARTIFACTS, 'qa-report.json'))}`);
  const shown = failures.slice(0, 40);
  console.log('\nFailures:');
  for (const f of shown) console.log(`  ✗ ${f.label}${f.detail ? ` — ${f.detail}` : ''}`);
  if (failures.length > shown.length) console.log(`  … and ${failures.length - shown.length} more (see report)`);
  process.exitCode = 1;
}
