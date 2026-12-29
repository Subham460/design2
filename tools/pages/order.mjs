import { head, header, footer, sprite, icon } from '../components.mjs';
import { esc, fill, isoToLong } from '../lib.mjs';

/* Wording below is the reference transcript supplied for this project. Do not edit.
 * It is reproduced verbatim in English on both language versions of this page. */
const ORDER = {
  office:
    'Office of the Commissioner, Food Safety and Drug Administration, Uttar Pradesh (U.P.), Lucknow',
  letterNo: 'F.S.D.A./A.K./2026-27/838 (number handwritten)',
  date: '01/10/2026',
  dpcoLead: 'Paragraph 25 of the Drug Price Control Order (DPCO), 2013 provides that:',
  dpcoQuote:
    '"Every retailer and dealer shall display the price list, as furnished by the manufacturer or importer, at a conspicuous place on the premises where he carries on business, so that it is easily accessible to any person wishing to see or know it."',
  pAfterQuote: 'The above provision of the DPCO applies to all pharmacies, including hospital pharmacies.',
  pFacts:
    'The facts found during enforcement action taken by UPFSDA in recent months make it clear that licensed firms are not taking the action required under this provision. It has come to light during inspection/enforcement that drug manufacturers, marketers and stockists give heavy discounts to pharmacies located in various hospitals and sell medicines to them at rates far below the Maximum Retail Price (MRP), but no benefit of this discount reaches patients. The MRP of many medicines has been found to be several multiples of their purchase price, and pharmacies sell medicines to patients at prices far higher than their own purchase price.',
  pGap:
    'Such a wide gap between the purchase price of medicines and their MRP/selling price also gives rise to the apprehension that the medicines may be counterfeit/spurious.',
  pCourt:
    "It is noteworthy that the Hon'ble Supreme Court has also taken cognizance of these facts in W.P.(C) No. 717/2026, Sanjay Kulshreshtha vs. Union of India, and other cases.",
  pPowers:
    'In view of the above facts, and in exercise of the powers conferred by Sections 18(B), 22(1)(cca) and 22(1)(d) of the Drugs and Cosmetics Act, 1940, all pharmacy licence holders located in the State are hereby directed as follows:',
  d1Lead: 'It shall be mandatory for every pharmacy (Retail) to set up a public website and display the following information on it:',
  d1Items: [
    'Licence details (name of the pharmacy, licence number, name of the licence holder and address of the licensed premises).',
    'Details of the pharmacist appointed by the pharmacy (firm/hospital): name, registration number and photograph.',
    'Stock details (weekly).',
  ],
  d2: 'The above information shall be updated regularly.',
  d3Lead:
    'Pharmacies operating within hospital premises, or operated for hospital in-patients, where patients have no practical alternative for buying medicines/medical devices/nutraceuticals, must display their price list on the website in the following format:',
  cols: [
    'Manufacturer name',
    'Brand name',
    'Generic drug name',
    'PTR: Price to Retail (Hospital)',
    'PTC: Price to Consumer',
  ],
  d3a: '"Price to Retail" means the rate at which the hospital pharmacy purchases medicines from the manufacturer/marketer.',
  d3b: '"Price to Consumer" means the price fixed by the hospital pharmacy for sale to the patient.',
  d4: 'It shall be mandatory for all pharmacies to prominently display the website URL at their counter and to make it available to customers through an app, QR code, etc.',
  pClosing:
    'UPFSDA is issuing the above directions in the wider public interest, keeping in view the uninterrupted supply of safe and quality medicines. This is not a price control order; it is based on self-disclosure of necessary information by pharmacies in the public interest.',
  signMark: '(Signature mark)',
  signName: '(Dr. Roshan Jacob)',
  signRole: 'Commissioner',
  copyLetterNo: 'F.S.D.A./A.K./2026-27/ (number left blank), of even date.',
  copyLead: 'Copy forwarded to the following for information and necessary action:',
  copyList: [
    'Secretary, Food Safety and Drug Administration, U.P., Lucknow.',
    'All Divisional Commissioners, U.P.',
    'Additional Commissioner (Administration), Food Safety and Drug Administration, U.P., Lucknow.',
    'All District Magistrates, U.P.',
    'Deputy Commissioner (Drugs), Food Safety and Drug Administration, U.P., Lucknow.',
    'All Assistant Commissioners (Drugs), Office of the Divisional Commissioner, Food Safety and Drug Administration, U.P.',
    'All Drug Inspectors, Office of the District Magistrate, Food Safety and Drug Administration, U.P., with the direction to ensure that a copy of the said order reaches all pharmacies in their area of work.',
    'All Chemist & Drugist Associations, U.P.',
    'Guard file.',
  ],
};

function signature() {
  return `<div class="order-sign">
        <span class="order-sign__mark">${esc(ORDER.signMark)}</span>
        <strong class="order-sign__name">${esc(ORDER.signName)}</strong>
        <span class="order-sign__role">${esc(ORDER.signRole)}</span>
      </div>`;
}

function transcript(T) {
  return `<article class="order-doc" lang="en-IN" aria-label="${esc(T.orderPage.transcriptLabel)}">
      <header class="order-doc__head">
        <p class="order-doc__office">${esc(ORDER.office)}</p>
        <dl class="order-doc__meta">
          <div><dt>Letter No.:</dt><dd>${esc(ORDER.letterNo)}</dd></div>
          <div><dt>Date:</dt><dd>${esc(ORDER.date)}</dd></div>
        </dl>
        <h2 class="order-doc__title" id="order">ORDER</h2>
      </header>

      <section class="order-doc__section" id="dpco-25" aria-labelledby="dpco-25-title">
        <h3 class="order-doc__h3" id="dpco-25-title">Paragraph 25 of the Drug Price Control Order (DPCO), 2013</h3>
        <p>${esc(ORDER.dpcoLead)}</p>
        <blockquote class="order-quote"><p>${esc(ORDER.dpcoQuote)}</p></blockquote>
        <p>${esc(ORDER.pAfterQuote)}</p>
      </section>

      <p>${esc(ORDER.pFacts)}</p>
      <p>${esc(ORDER.pGap)}</p>
      <p>${esc(ORDER.pCourt)}</p>
      <p>${esc(ORDER.pPowers)}</p>

      <ol class="order-directions">
        <li class="order-direction" id="direction-1">
          <p>${esc(ORDER.d1Lead)}</p>
          <ul class="order-sublist">
            ${ORDER.d1Items.map((i) => `<li>${esc(i)}</li>`).join('\n            ')}
          </ul>
        </li>
        <li class="order-direction" id="direction-2">
          <p>${esc(ORDER.d2)}</p>
        </li>
        <li class="order-direction" id="direction-3">
          <p>${esc(ORDER.d3Lead)}</p>
          <div class="order-format-wrap" role="region" aria-label="${esc(T.orderPage.formatTableRegion)}" tabindex="0">
            <table class="order-format" id="price-format">
              <caption class="sr-only">Price list format prescribed in Direction 3</caption>
              <thead>
                <tr>
                  ${ORDER.cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('\n                  ')}
                </tr>
              </thead>
              <tbody>
                <tr><td></td><td></td><td></td><td></td><td></td></tr>
              </tbody>
            </table>
          </div>
          <p class="order-lettered"><span class="order-lettered__tag">a.</span> ${esc(ORDER.d3a)}</p>
          <p class="order-lettered"><span class="order-lettered__tag">b.</span> ${esc(ORDER.d3b)}</p>
        </li>
        <li class="order-direction" id="direction-4">
          <p>${esc(ORDER.d4)}</p>
        </li>
      </ol>

      <p>${esc(ORDER.pClosing)}</p>

      ${signature()}

      <section class="order-doc__section order-copy" id="copy-forwarded" aria-labelledby="copy-forwarded-title">
        <p class="order-copy__letter">Letter No.: ${esc(ORDER.copyLetterNo)}</p>
        <h3 class="order-doc__h3" id="copy-forwarded-title">Copy forwarded</h3>
        <p><strong>${esc(ORDER.copyLead)}</strong></p>
        <ol class="order-copy__list">
          ${ORDER.copyList.map((c) => `<li>${esc(c)}</li>`).join('\n          ')}
        </ol>
        ${signature()}
      </section>
    </article>`;
}

export function renderOrder(ctx) {
  const { lang, d: T, data } = ctx;
  const O = T.orderPage;
  const P = data.PHARMACY;
  const other = lang === 'en' ? 'hi' : 'en';

  const toc = O.toc
    .map((t) => `<li><a class="toc__link" href="${t.href}">${esc(t.label)}</a></li>`)
    .join('\n        ');

  const mapping = O.mapping
    .map(
      (m, i) => `<article class="map-card">
          <div class="map-card__dir"><span class="eyebrow__num">0${i + 1}</span> ${esc(m.dir)}</div>
          <p class="map-card__order">${esc(m.order)}</p>
          <ul class="map-card__links">
            ${m.links
              .map(
                (l) =>
                  `<li><a class="text-link" href="${ctx.to(l.page, lang, l.hash)}">${esc(l.label)} ${icon('arrow-right')}</a></li>`,
              )
              .join('\n            ')}
          </ul>
        </article>`,
    )
    .join('\n        ');

  const summary = `<section class="summary-box no-print" id="summary" aria-labelledby="summary-title"${lang === 'hi' ? ' lang="hi"' : ''}>
        <div class="summary-box__head">
          <span class="pill pill--ink">${esc(O.eyebrow.split('·')[0].trim())}</span>
          <h2 class="h3" id="summary-title">${esc(O.summaryTitle)}</h2>
        </div>
        <p class="summary-box__note">${icon('info')} ${esc(O.summaryNote)}</p>
        <ul class="summary-box__list">
          ${O.summaryItems.map((s) => `<li>${esc(s)}</li>`).join('\n          ')}
        </ul>
      </section>`;

  /* Running print labels live in the @page margin boxes: Chromium supports
     them (they repeat on every page without overlapping the transcript), and
     browsers that do not support margin boxes still print the transcript
     cleanly without a stray fixed-position overlay. */
  const cssString = (s) => `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\s*\n\s*/g, ' ')}"`;
  const marginBox =
    'font-family: "Nunito", "Noto Sans Devanagari", system-ui, sans-serif; font-size: 7.6pt; line-height: 1.35; color: var(--muted-foreground);';
  const extraHead = `<style>
@media print {
  @page order {
    @top-left { content: ${cssString(O.printHeader)}; ${marginBox} vertical-align: bottom; border-bottom: 0.5pt solid var(--border); padding-bottom: 2mm; }
    @bottom-left { content: ${cssString(O.printFooter)}; ${marginBox} vertical-align: top; border-top: 0.5pt solid var(--border); padding-top: 2mm; }
  }
}
</style>
`;

  return `${head({
    lang,
    page: 'order',
    ctx,
    title: T.meta.order.title,
    description: T.meta.order.description,
    bodyClass: 'page-order',
    extraHead,
  })}
${sprite()}
${header(ctx)}
<main id="main">
  <section class="order-hero no-print">
    <div class="container">
      <a class="crumb" href="${ctx.to('record', lang, 'poster')}">${icon('arrow-right', 'icon icon--flip')} ${esc(T.posterPage.back)}</a>
      <p class="eyebrow">${esc(O.eyebrow)}</p>
      <h1 class="h1 order-hero__title">${esc(O.h1)}</h1>
      <p class="lede order-hero__lede">${esc(O.lede)}</p>
      <div class="notice-card">
        <div class="notice-card__icon" aria-hidden="true">${icon('info')}</div>
        <div class="notice-card__copy">
          <h2 class="notice-card__title">${esc(O.noticeTitle)}</h2>
          <p>${esc(O.noticeBody)}</p>
        </div>
        <div class="notice-card__actions">
          <button class="btn btn--primary" type="button" data-print>${icon('printer')} ${esc(O.printBtn)}</button>
          <a class="btn btn--ghost" href="${ctx.to('record', lang)}">${icon('arrow-right', 'icon icon--flip')} ${esc(O.backToRecord)}</a>
        </div>
      </div>
    </div>
  </section>

  <div class="container order-layout">
    <aside class="order-aside no-print" aria-labelledby="toc-title">
      <nav class="toc" aria-labelledby="toc-title">
        <h2 class="toc__title" id="toc-title">${esc(O.tocLabel)}</h2>
        <ol class="toc__list">
          ${toc}
        </ol>
      </nav>
      <p class="order-aside__meta">
        <span class="order-aside__label">${esc(O.transcriptLabel)}</span>
        <span>${esc(P.orderLetterNo)} · ${esc(isoToLong(P.orderDateISO, lang))}</span>
      </p>
    </aside>

    <div class="order-main">
      <p class="order-lang-note no-print">${icon('info')} ${esc(O.orderLangNote)}</p>
      <div class="order-doc-card">
        ${transcript(T)}
      </div>

      <section class="order-mapping no-print" id="mapping" aria-labelledby="mapping-title">
        <p class="eyebrow">${esc(O.eyebrow)}</p>
        <h2 class="h2" id="mapping-title">${esc(O.mappingTitle)}</h2>
        <p class="lede">${esc(O.mappingLede)}</p>
        <div class="map-grid">
          ${mapping}
        </div>
      </section>

      ${
        lang === 'hi'
          ? summary
          : `<p class="order-summary-link no-print">${icon('info')} <a class="text-link" href="${ctx.to('order', 'hi', 'summary')}" hreflang="hi" lang="hi">अनौपचारिक हिंदी सारांश पढ़ें ${icon('arrow-right')}</a></p>`
      }
    </div>
  </div>
</main>
${footer(ctx)}
<script src="${ctx.asset('assets/js/site.js')}" defer></script>
</body>
</html>
`;
}
