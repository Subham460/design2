#!/usr/bin/env node
/* Builds derived assets:
 *   - A4 counter poster PDFs (English + Hindi) by printing the poster pages with Playwright Chromium
 *   - WebP previews rendered from those PDFs (tools/render_previews.py)
 *
 * Run `npm run qr` first (or `npm run assets` which runs both via the "assets" script).
 */
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { ASSETS, SITE } from './data.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

const server = http.createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    let rel = urlPath.replace(/^\/+/, '');
    if (rel === '' || rel.endsWith('/')) rel += 'index.html';
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT)) throw new Error('forbidden');
    const data = await fsp.readFile(file);
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(data);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
  }
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;

const browser = await chromium.launch();
let failed = false;
try {
  for (const lang of ['en', 'hi']) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 1600 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`console: ${m.text()}`);
    });
    page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()}`));
    const target = `${base}/${lang === 'hi' ? 'hi/' : ''}poster/`;
    await page.goto(target, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(async () => {
      await Promise.all(Array.from(document.images).map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }))));
    });
    if (errors.length) throw new Error(`[${lang}] poster page errors:\n${errors.join('\n')}`);

    const outPdf = path.join(ROOT, ASSETS.posterPdf[lang]);
    await fsp.mkdir(path.dirname(outPdf), { recursive: true });
    await page.pdf({
      path: outPdf,
      printBackground: true,
      preferCSSPageSize: true,
      tagged: true,
      outline: false,
    });
    const pdf = await fsp.readFile(outPdf);
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    console.log(`  ${ASSETS.posterPdf[lang]}: ${(pdf.length / 1024).toFixed(1)} kB, ~${pages} page(s)`);
    await page.close();
  }
} catch (err) {
  failed = true;
  console.error(err);
} finally {
  await browser.close();
  server.close();
}
if (failed) process.exit(1);

/* Render PNG previews from the PDFs (so what you see is exactly what prints). */
const args = [
  'tools/render_previews.py',
  path.join(ROOT, ASSETS.posterPdf.en),
  path.join(ROOT, ASSETS.posterPdf.hi),
  path.join(ROOT, ASSETS.posterPreview.en),
  path.join(ROOT, ASSETS.posterPreview.hi),
];
const out = execFileSync('python3', args, { cwd: ROOT, encoding: 'utf8' });
process.stdout.write(out);
console.log(`Poster PDFs + previews built. Canonical record URL: ${SITE.canonicalRecordUrl}`);
