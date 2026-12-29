import path from 'node:path';
import { I18N } from './i18n.mjs';
import * as data from './data.mjs';

/* ---------- escaping ---------- */
export function esc(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Replace {name} placeholders in a string with values. Unknown keys are left as-is. */
export function fill(template, vars = {}) {
  return String(template).replace(/\{(\w+)\}/g, (match, key) => (key in vars ? String(vars[key]) : match));
}

/* ---------- money (Indian grouping, 2 decimals) ---------- */
const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export function inr(n) {
  return inrFormatter.format(n);
}

/* ---------- dates (deterministic, from ISO strings only) ---------- */
const MONTHS = {
  en: {
    long: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    short: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  },
  hi: {
    long: ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
    short: ['जन', 'फर', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सित', 'अक्टू', 'नव', 'दिस'],
    days: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  },
};

/** @param {string} iso YYYY-MM-DD */
export function dateParts(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) throw new Error(`Bad ISO date: ${iso}`);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), wd: d.getUTCDay() };
}

export function formatDate(iso, lang = 'en', { weekday = true, month = 'long', year = true } = {}) {
  const p = dateParts(iso);
  const L = MONTHS[lang];
  const monthName = L[month][p.m];
  const parts = [];
  if (weekday) parts.push(`${L.days[p.wd]},`);
  parts.push(String(p.d));
  parts.push(monthName);
  if (year) parts.push(String(p.y));
  return parts.join(' ');
}

export const isoToLong = (iso, lang = 'en') => formatDate(iso, lang, { weekday: true, month: 'long', year: true });
export const isoToShort = (iso, lang = 'en') =>
  formatDate(iso, lang, { weekday: false, month: lang === 'hi' ? 'long' : 'short', year: true });
export const isoToDayMonth = (iso, lang = 'en') =>
  formatDate(iso, lang, { weekday: false, month: lang === 'hi' ? 'long' : 'short', year: false });

/* ---------- path helpers (site is served from a sub-path on Pages and from root locally) ---------- */
const PAGES = { record: 'pharmacy', poster: 'poster', order: 'order' };

export function pageDir(page, lang = 'en') {
  const base = PAGES[page];
  if (!base) throw new Error(`Unknown page: ${page}`);
  return lang === 'hi' ? `hi/${base}` : base;
}

/** Relative href from one page directory to another, always directory-style. */
export function relHref(fromDir, toDir, hash = '') {
  let r = path.posix.relative(`/${fromDir}`, `/${toDir}`);
  r = r === '' ? './' : `${r}/`;
  return hash ? `${r}#${hash}` : r;
}

export function absPageUrl(page, lang = 'en', hash = '') {
  const dir = pageDir(page, lang);
  return `https://subham460.github.io/design2/${dir}/${hash ? `#${hash}` : ''}`;
}

export function depthOf(dir) {
  return dir.split('/').length;
}

export function createCtx({ lang, page }) {
  const dir = pageDir(page, lang);
  const depth = depthOf(dir);
  return {
    lang,
    page,
    dir,
    depth,
    prefix: '../'.repeat(depth),
    d: I18N[lang],
    data,
    /** href to another page in a given language (defaults to current language) */
    to(targetPage, targetLang = lang, hash = '') {
      return relHref(dir, pageDir(targetPage, targetLang), hash);
    },
    /** href to an asset relative to the site root */
    asset(rel) {
      return `${'../'.repeat(depth)}${rel}`;
    },
  };
}

/* ---------- small assertions ---------- */
export function assert(cond, message) {
  if (!cond) throw new Error(`Assertion failed: ${message}`);
}

export function groupBy(items, keyFn) {
  const out = new Map();
  for (const item of items) {
    const k = keyFn(item);
    if (!out.has(k)) out.set(k, []);
    out.get(k).push(item);
  }
  return out;
}

export function uniqueSorted(values) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}
