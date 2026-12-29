/* Shared markup: SVG sprite (icons, character marks, doodles), <head>, header, footer. */
import { PHARMACY, SITE, ASSETS } from './data.mjs';
import { esc, fill, absPageUrl, isoToLong } from './lib.mjs';

/* ------------------------------------------------------------------ */
/* Inline SVG sprite                                                   */
/* ------------------------------------------------------------------ */

const ICONS = {
  phone:
    '<path d="M21.5 16.6v2.9a2 2 0 0 1-2.2 2 19.6 19.6 0 0 1-8.5-3 19.3 19.3 0 0 1-6-6 19.6 19.6 0 0 1-3-8.6 2 2 0 0 1 2-2.2h2.9a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L9.8 9.4a16 16 0 0 0 6 6l1.1-1.2a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2.1Z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.8 7.2 8.2 6 8.2-6"/>',
  pin: '<path d="M12 21.2s7-6.3 7-11.2a7 7 0 1 0-14 0c0 4.9 7 11.2 7 11.2Z"/><circle cx="12" cy="10" r="2.6"/>',
  check: '<path d="m4.5 12.6 4.8 4.8L19.5 6.6"/>',
  'arrow-right': '<path d="M4 12h15M13.2 6.2 19 12l-5.8 5.8"/>',
  'arrow-up-right': '<path d="M7 17 17 7M8.2 7H17v8.8"/>',
  'arrow-up': '<path d="M12 20V5M6 11l6-6 6 6"/>',
  search: '<circle cx="11" cy="11" r="6.8"/><path d="m16 16 5 5"/>',
  x: '<path d="m5.5 5.5 13 13M18.5 5.5l-13 13"/>',
  menu: '<path d="M4 7.5h16M4 12h16M4 16.5h16"/>',
  printer:
    '<path d="M7 8V3.5h10V8M7 17H5.2A2.2 2.2 0 0 1 3 14.8v-4.6A2.2 2.2 0 0 1 5.2 8h13.6A2.2 2.2 0 0 1 21 10.2v4.6a2.2 2.2 0 0 1-2.2 2.2H17M7 14.5h10V21H7z"/>',
  download: '<path d="M12 4v11M7.5 11l4.5 4.5L16.5 11M5 20h14"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 13.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4.5"/>',
  clock: '<circle cx="12" cy="12" r="8.8"/><path d="M12 7v5.3l3.2 2"/>',
  file: '<path d="M13.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5Z"/><path d="M13.5 3v5.5H19M8.5 13h7M8.5 16.5h5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  refresh: '<path d="M20.5 4.5v5h-5M3.5 19.5v-5h5"/><path d="M5.2 9.4A7.6 7.6 0 0 1 18.6 7l1.9 2.5M18.8 14.6A7.6 7.6 0 0 1 5.4 17l-1.9-2.5"/>',
  qr: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.2"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.2"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.2"/><path d="M13.5 13.5h3v3h-3zM17.5 17.5h3v3h-3zM13.5 20.5h1M20.5 13.5h-1"/>',
  info: '<circle cx="12" cy="12" r="8.8"/><path d="M12 11v5M12 7.6v.2"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  eye: '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
  whatsapp:
    '<path d="M20.5 11.6a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.5-4.6A8.4 8.4 0 1 1 20.5 11.6Z"/><path d="M8.8 8.2c.2-.5.5-.5.8-.5h.6c.2 0 .5 0 .7.5l.7 1.7c.1.3 0 .5-.1.7l-.6.8c-.2.2-.2.4-.1.6a6.8 6.8 0 0 0 3 2.7c.3.1.5.1.7-.1l.8-1c.2-.2.4-.2.6-.1l1.7.8c.3.1.4.3.4.5a2 2 0 0 1-1.3 2c-.6.2-1.4.2-2.4-.1a11.7 11.7 0 0 1-5.6-4.6 6.3 6.3 0 0 1-1.1-3.4c0-.5.3-.9.2-1Z"/>',
};

function iconSymbols() {
  return Object.entries(ICONS)
    .map(
      ([name, body]) =>
        `<symbol id="i-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${body}</symbol>`,
    )
    .join('\n');
}

/* Neo Memphis geometric stickers (flat confetti shapes, 2.5px ink outlines, tokens only). */
const MARKS = `
<symbol id="mark-1" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21.5" fill="var(--accent)" stroke="var(--border)" stroke-width="2.5"/><path d="M24 11 36 35H12Z" fill="var(--primary)" stroke="var(--border)" stroke-width="2.5" stroke-linejoin="round"/></symbol>
<symbol id="mark-2" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21.5" fill="var(--secondary)" stroke="var(--border)" stroke-width="2.5"/><rect x="13" y="13" width="22" height="22" rx="5" fill="var(--card)" stroke="var(--border)" stroke-width="2.5" transform="rotate(-8 24 24)"/></symbol>
<symbol id="mark-3" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21.5" fill="var(--card)" stroke="var(--border)" stroke-width="2.5"/><path d="M11 27c3-11 8-11 12-3s9 8 14-4" fill="none" stroke="var(--primary)" stroke-width="4.5" stroke-linecap="round"/></symbol>
<symbol id="mark-4" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21.5" fill="var(--primary)" stroke="var(--border)" stroke-width="2.5"/><path d="M24 12v24M12 24h24" stroke="var(--primary-foreground)" stroke-width="6" stroke-linecap="round"/></symbol>
<symbol id="mark-5" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21.5" fill="var(--muted)" stroke="var(--border)" stroke-width="2.5"/><path d="M11 24a13 13 0 0 1 26 0Z" fill="var(--secondary)" stroke="var(--border)" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="33" r="3" fill="var(--primary)"/></symbol>
<symbol id="mark-6" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21.5" fill="var(--accent)" stroke="var(--border)" stroke-width="2.5"/><circle cx="24" cy="24" r="10" fill="var(--card)" stroke="var(--border)" stroke-width="2.5"/><circle cx="24" cy="24" r="3.5" fill="var(--primary)"/></symbol>
<symbol id="mark-7" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21.5" fill="var(--secondary)" stroke="var(--border)" stroke-width="2.5"/><circle cx="17" cy="24" r="3" fill="var(--foreground)"/><circle cx="24" cy="24" r="3" fill="var(--foreground)"/><circle cx="31" cy="24" r="3" fill="var(--foreground)"/></symbol>
`;

const DOODLES = `
<symbol id="doodle-arrow" viewBox="0 0 72 80"><path d="M8 8c24 3 43 18 39 39-3 16-23 21-30 8-6-12 8-23 21-16 14 7 19 23 16 39" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><path d="m44 71 10 9 11-8" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="doodle-squiggle" viewBox="0 0 88 44"><path d="M4 32C12 8 21 8 30 24s19 18 28-2 19-18 26-6" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></symbol>
<symbol id="doodle-sparkle" viewBox="0 0 48 48"><path d="M24 2c1.8 12.8 8.4 19.8 22 22-13.6 2.2-20.2 9.2-22 22-1.8-12.8-8.4-19.8-22-22C15.6 21.8 22.2 14.8 24 2Z" fill="currentColor" stroke="var(--border)" stroke-width="2.5" stroke-linejoin="round"/></symbol>
<symbol id="doodle-flower" viewBox="0 0 64 64"><g fill="var(--accent)" stroke="var(--border)" stroke-width="2.5"><ellipse cx="32" cy="14" rx="9" ry="11"/><ellipse cx="32" cy="50" rx="9" ry="11"/><ellipse cx="14" cy="32" rx="11" ry="9"/><ellipse cx="50" cy="32" rx="11" ry="9"/><ellipse cx="19.3" cy="19.3" rx="9" ry="11" transform="rotate(-45 19.3 19.3)"/><ellipse cx="44.7" cy="44.7" rx="9" ry="11" transform="rotate(-45 44.7 44.7)"/><ellipse cx="44.7" cy="19.3" rx="9" ry="11" transform="rotate(45 44.7 19.3)"/><ellipse cx="19.3" cy="44.7" rx="9" ry="11" transform="rotate(45 19.3 44.7)"/></g><circle cx="32" cy="32" r="10" fill="var(--primary)" stroke="var(--border)" stroke-width="2.5"/></symbol>
`;

export function sprite() {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="sprite" aria-hidden="true" focusable="false" width="0" height="0">
${iconSymbols()}
${MARKS}
${DOODLES}
</svg>`;
}

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

export function icon(name, cls = 'icon') {
  return `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;
}

export function mark(n, cls = 'avatar') {
  return `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="#mark-${n}"></use></svg>`;
}

export function doodle(name, cls = 'doodle') {
  return `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#doodle-${name}"></use></svg>`;
}

export function brandMarkSVG() {
  return `<svg class="brand__mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" fill="var(--card)" stroke="var(--border)" stroke-width="2.5"/>
  <path d="M16 8.5v15M8.5 16h15" fill="none" stroke="var(--primary)" stroke-width="5" stroke-linecap="round"/>
</svg>`;
}

/* ------------------------------------------------------------------ */
/* Document head                                                       */
/* ------------------------------------------------------------------ */

export function head({ lang, page, ctx, title, description, bodyClass = '', extraHead = '' }) {
  const htmlLang = lang === 'hi' ? 'hi' : 'en-IN';
  const canonical = absPageUrl(page, lang);
  const altEn = absPageUrl(page, 'en');
  const altHi = absPageUrl(page, 'hi');
  const p = ctx.prefix;
  const fontsToPreload =
    lang === 'hi'
      ? ['neo/fredoka-latin.woff2', 'neo/nunito-latin.woff2', 'neo/noto-sans-devanagari.woff2']
      : ['neo/fredoka-latin.woff2', 'neo/nunito-latin.woff2'];
  const preloads = fontsToPreload
    .map(
      (f) =>
        `<link rel="preload" href="${p}assets/fonts/${f}" as="font" type="font/woff2" crossorigin>`,
    )
    .join('\n');
  const ogLocale = lang === 'hi' ? 'hi_IN' : 'en_IN';
  return `<!doctype html>
<html lang="${htmlLang}" data-page="${page}" data-lang="${lang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#fff6df">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en-IN" href="${altEn}">
<link rel="alternate" hreflang="hi" href="${altHi}">
<link rel="alternate" hreflang="x-default" href="${altEn}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(PHARMACY.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="${ogLocale}">
<link rel="icon" href="${p}assets/img/favicon.svg" type="image/svg+xml">
${preloads}
<link rel="stylesheet" href="${p}assets/css/site.css">
<script>document.documentElement.classList.remove('no-js');document.documentElement.classList.add('js');</script>
${extraHead}</head>
<body id="top" class="${bodyClass}" data-repo="${SITE.repo}">`;
}

/* ------------------------------------------------------------------ */
/* Language switch                                                     */
/* ------------------------------------------------------------------ */

export function langSwitch(ctx) {
  const d = ctx.d;
  const enHref = ctx.to(ctx.page, 'en');
  const hiHref = ctx.to(ctx.page, 'hi');
  const c = d.common;
  return `<div class="lang-switch" role="group" aria-label="${esc(c.language)}">
  <a class="lang-switch__link" href="${enHref}" hreflang="en-IN" lang="en-IN" data-lang-link data-lang="en" aria-label="${esc(`${c.langEn} — ${c.langEnAria}`)}"${ctx.lang === 'en' ? ' aria-current="true"' : ''}>${esc(c.langEn)}</a>
  <a class="lang-switch__link" href="${hiHref}" hreflang="hi" lang="hi" data-lang-link data-lang="hi" aria-label="${esc(`${c.langHi} — ${c.langHiAria}`)}"${ctx.lang === 'hi' ? ' aria-current="true"' : ''}>${esc(c.langHi)}</a>
</div>`;
}

/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */

function navLinks(ctx, { mobile = false } = {}) {
  const d = ctx.d;
  const cls = mobile ? 'mobile-menu__link' : 'site-nav__link';
  const items = [
    ['licence', 'licence', 'record'],
    ['pharmacists', 'pharmacists', 'record'],
    ['stock', 'stock', 'record'],
    ['price-list', 'priceList', 'record'],
    ['poster', 'poster', 'record'],
  ];
  const links = items
    .map(([hash, key]) => `<a class="${cls}" href="${ctx.to('record', ctx.lang, hash)}">${esc(d.nav[key])}</a>`)
    .join('\n      ');
  const orderHref = ctx.to('order', ctx.lang);
  const isOrder = ctx.page === 'order';
  const orderLink = `<a class="${cls}" href="${orderHref}"${isOrder ? ' aria-current="page"' : ''}>${esc(d.nav.order)}</a>`;
  return `${links}\n      ${orderLink}`;
}

export function header(ctx) {
  const d = ctx.d;
  const n = d.nav;
  const homeHref = ctx.to('record', ctx.lang);
  const ctaHref = ctx.to('record', ctx.lang, 'price-list');
  const hours = ctx.d.pharmacyHours;
  return `<a class="skip-link" href="#main">${esc(d.common.skip)}</a>
<header class="site-header" data-header>
  <div class="container site-header__inner">
    <a class="brand" href="${homeHref}">
      ${brandMarkSVG()}
      <span class="brand__text">
        <span class="brand__name">${esc(PHARMACY.name)}</span>
        <span class="brand__sub">${esc(d.brand.sub)}</span>
      </span>
    </a>
    <nav class="site-nav" aria-label="${esc(n.primary)}">
      ${navLinks(ctx)}
    </nav>
    <div class="site-header__actions">
      ${langSwitch(ctx)}
      <a class="btn btn--primary btn--sm site-header__cta" href="${ctaHref}">${esc(n.cta)}</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" data-nav-toggle>
        ${icon('menu', 'nav-toggle__icon nav-toggle__icon--open')}
        ${icon('x', 'nav-toggle__icon nav-toggle__icon--close')}
        <span class="sr-only" data-nav-toggle-label>${esc(n.menuOpen)}</span>
      </button>
    </div>
  </div>
  <div class="mobile-menu" id="mobile-menu" data-mobile-menu hidden>
    <div class="container mobile-menu__inner">
      <nav class="mobile-menu__nav" aria-label="${esc(n.menuTitle)}">
        ${navLinks(ctx, { mobile: true })}
      </nav>
      <div class="mobile-menu__foot">
        <a class="btn btn--primary mobile-menu__cta" href="${ctaHref}">${esc(d.hero.ctaPrimary)}</a>
        <a class="mobile-menu__phone" href="${PHARMACY.phoneHref}">${icon('phone')} <span>${esc(PHARMACY.phoneDisplay)}</span></a>
        <p class="mobile-menu__hours">${icon('clock')} <span>${esc(hours)}</span></p>
      </div>
    </div>
  </div>
</header>`;
}

/** Slim header used on the printable poster page. */
export function slimHeader(ctx) {
  const d = ctx.d;
  return `<a class="skip-link" href="#main">${esc(d.common.skip)}</a>
<header class="site-header site-header--slim no-print" data-header>
  <div class="container site-header__inner">
    <a class="brand" href="${ctx.to('record', ctx.lang)}">
      ${brandMarkSVG()}
      <span class="brand__text">
        <span class="brand__name">${esc(PHARMACY.name)}</span>
        <span class="brand__sub">${esc(d.brand.sub)}</span>
      </span>
    </a>
    <div class="site-header__actions">
      ${langSwitch(ctx)}
      <a class="btn btn--ghost btn--sm slim-header__back" href="${ctx.to('record', ctx.lang, 'poster')}" aria-label="${esc(d.posterPage.back)}">
        ${icon('arrow-right', 'icon icon--flip')}<span class="slim-header__back-text">${esc(d.posterPage.back)}</span>
      </a>
    </div>
  </div>
</header>`;
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

export function footer(ctx) {
  const d = ctx.d;
  const f = d.footer;
  const stockDate = isoToLong(ctx.data.META.stockUpdatedISO, ctx.lang);
  const priceDate = isoToLong(ctx.data.META.priceEffectiveISO, ctx.lang);
  const recordLinks = [
    ['licence', d.nav.licence],
    ['pharmacists', d.nav.pharmacists],
    ['stock', d.nav.stock],
    ['price-list', d.nav.priceList],
    ['poster', d.posterPage.crumb],
    ['corrections', f.correctionsLink],
  ];
  return `<footer class="site-footer no-print">
  <div class="container">
    <div class="site-footer__top">
      <div class="site-footer__brand">
        <a class="brand brand--footer" href="${ctx.to('record', ctx.lang)}">
          ${brandMarkSVG()}
          <span class="brand__text">
            <span class="brand__name">${esc(PHARMACY.name)}</span>
            <span class="brand__sub">${esc(d.brand.sub)}</span>
          </span>
        </a>
        <p class="site-footer__tagline">${esc(f.tagline)}</p>
        <p class="site-footer__demo"><span class="pill pill--ink">${esc(d.common.demoPill)}</span> ${esc(d.demo.footer)}</p>
      </div>
      <nav class="site-footer__col" aria-labelledby="footer-record-title">
        <h2 class="site-footer__title" id="footer-record-title">${esc(f.colRecord)}</h2>
        <ul class="site-footer__list">
          ${recordLinks.map(([hash, label]) => `<li><a href="${ctx.to('record', ctx.lang, hash)}">${esc(label)}</a></li>`).join('\n          ')}
        </ul>
      </nav>
      <nav class="site-footer__col" aria-labelledby="footer-counter-title">
        <h2 class="site-footer__title" id="footer-counter-title">${esc(f.colCounter)}</h2>
        <ul class="site-footer__list">
          <li><a href="${ctx.to('poster', 'en')}">${esc(f.posterEn)}</a></li>
          <li><a href="${ctx.to('poster', 'hi')}" lang="hi">${esc(f.posterHi)}</a></li>
          <li><a href="${ctx.asset(ASSETS.posterPdf.en)}" type="application/pdf">${esc(f.pdfLabel)} <span class="site-footer__meta">PDF</span></a></li>
          <li><a href="${ctx.asset(ASSETS.posterPdf.hi)}" type="application/pdf" lang="hi">${esc(f.pdfHiLabel)} <span class="site-footer__meta">PDF</span></a></li>
          <li><a href="${ctx.to('order', ctx.lang)}">${esc(f.orderLink)}</a></li>
        </ul>
      </nav>
      <div class="site-footer__col">
        <h2 class="site-footer__title">${esc(f.colContact)}</h2>
        <ul class="site-footer__list site-footer__list--contact">
          <li>
            <span class="site-footer__label">${esc(f.phoneLabel)}</span>
            <a class="site-footer__phone" href="${PHARMACY.phoneHref}">${icon('phone')} ${esc(PHARMACY.phoneDisplay)}</a>
          </li>
          <li>
            <span class="site-footer__label">${esc(f.emailLabel)}</span>
            <a href="mailto:${PHARMACY.email}">${icon('mail')} ${esc(PHARMACY.email)}</a>
          </li>
          <li>
            <span class="site-footer__label">${esc(f.hoursLabel)}</span>
            <span class="site-footer__plain">${icon('clock')} ${esc(ctx.d.pharmacyHours)}</span>
          </li>
        </ul>
      </div>
    </div>
    <div class="site-footer__bottom">
      <p class="site-footer__legal">${esc(f.privacy)}<br>${esc(f.placeholder.replace('{phone}', PHARMACY.phoneDisplay).replace('{email}', PHARMACY.email))}</p>
      <p class="site-footer__updated">${esc(fill(f.updatedTemplate, { stockDate, priceDate }))}</p>
      <a class="site-footer__top-link" href="#top">${esc(f.top)} ${icon('arrow-up')}</a>
    </div>
  </div>
</footer>`;
}
