#!/usr/bin/env node
/* Generates the QR code for the canonical public record URL.
 * Output: assets/img/qr-pharmacy.png (1200 px, error correction H, 4-module quiet zone)
 *         assets/img/qr-pharmacy.svg (vector fallback)
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import { SITE, ASSETS } from './data.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = SITE.canonicalRecordUrl;
const options = {
  errorCorrectionLevel: 'H',
  margin: 4,
  color: { dark: '#000000', light: '#ffffff' },
};

await QRCode.toFile(path.join(ROOT, ASSETS.qrPng), url, {
  ...options,
  type: 'png',
  width: 1200,
});
const svg = await QRCode.toString(url, { ...options, type: 'svg' });
await fs.writeFile(path.join(ROOT, ASSETS.qrSvg), svg);
console.log(`QR generated for ${url}`);
console.log(`  ${ASSETS.qrPng}`);
console.log(`  ${ASSETS.qrSvg}`);
