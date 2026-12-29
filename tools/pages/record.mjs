import { head, header, footer, sprite, icon, mark, doodle } from '../components.mjs';
import { esc, fill, isoToLong, isoToShort, inr } from '../lib.mjs';
import { I18N } from '../i18n.mjs';

/* Search haystack for a stock row (lower-case, both languages so English queries work on the Hindi page). */
function stockHaystack(item, I18N) {
  return [
    item.name,
    item.form.en,
    item.form.hi,
    I18N.en.stock.categories[item.category],
    I18N.hi.stock.categories[item.category],
    I18N.en.stock.status[item.status],
    I18N.hi.stock.status[item.status],
  ]
    .join(' ')
    .toLowerCase();
}

function priceHaystack(row) {
  return [row.manufacturer, row.brand, row.generic, String(row.ptr), String(row.ptc)].join(' ').toLowerCase();
}

function thLabel(full) {
  const i = full.indexOf(':');
  if (i === -1) return esc(full);
  return `<span class="th-code">${esc(full.slice(0, i + 1))}</span>${esc(full.slice(i + 1))}`;
}

export function renderRecord(ctx) {
  const { d: T, data, lang } = ctx;
  const { PHARMACY, META, PHARMACISTS, STOCK, PRICES, ASSETS } = data;
  const D = I18N;

  const stockUpdatedLong = isoToLong(META.stockUpdatedISO, lang);
  const stockUpdatedShort = isoToShort(META.stockUpdatedISO, lang);
  const stockNextLong = isoToLong(META.stockNextISO, lang);
  const stockNextShort = isoToShort(META.stockNextISO, lang);
  const priceEffectiveLong = isoToLong(META.priceEffectiveISO, lang);
  const priceEffectiveShort = isoToShort(META.priceEffectiveISO, lang);

  const counts = {
    total: STOCK.length,
    in: STOCK.filter((s) => s.status === 'in').length,
    low: STOCK.filter((s) => s.status === 'low').length,
    out: STOCK.filter((s) => s.status === 'out').length,
  };
  const priceCount = PRICES.length;
  const otherLang = lang === 'en' ? 'hi' : 'en';
  const phoneLink = `<a class="inline-phone" href="${PHARMACY.phoneHref}">${esc(PHARMACY.phoneDisplay)}</a>`;
  const hours = T.pharmacyHours;

  /* ---------------------------------------------------------------- */
  /* Hero                                                              */
  /* ---------------------------------------------------------------- */

  const heroMarks = Array.from({ length: 7 }, (_, i) => mark(i + 1, `avatar hero__avatar hero__avatar--${i + 1}`)).join('\n        ');

  const licenceRows = PHARMACY.licences
    .map(
      (l) =>
        `<li class="licence-row"><span class="form-tag">${esc(l.form)}</span><span class="licence-no">${esc(l.number)}</span></li>`,
    )
    .join('\n            ');

  const hero = `<section class="hero" aria-labelledby="hero-title">
  <div class="hero__doodles" aria-hidden="true">
    ${doodle('arrow', 'hero__doodle hero__doodle--arrow')}
    ${doodle('squiggle', 'hero__doodle hero__doodle--squiggle')}
    ${doodle('flower', 'hero__doodle hero__doodle--flower')}
    ${doodle('sparkle', 'hero__doodle hero__doodle--sparkle')}
    ${doodle('sparkle', 'hero__doodle hero__doodle--sparkle2')}
  </div>
  <div class="container hero__inner">
    <div class="hero__marks" aria-hidden="true">
      ${heroMarks}
    </div>
    <p class="hero__eyebrow">
      <span class="hero__eyebrow-item"><span class="dot" aria-hidden="true"></span>${esc(T.hero.eyebrowA)}</span>
      <span class="hero__eyebrow-sep" aria-hidden="true">·</span>
      <span class="hero__eyebrow-item">${esc(T.hero.eyebrowB)}</span>
      <span class="pill pill--ink">${esc(T.common.demoPill)}</span>
    </p>
    <h1 class="hero__title" id="hero-title">${T.hero.titleHtml}</h1>
    <p class="hero__sub">${fill(T.hero.subHtml, { orderHref: ctx.to('order', lang) })}</p>

    <article class="licence-card" id="licence" aria-labelledby="licence-title">
      <header class="licence-card__top">
        <h2 class="licence-card__title" id="licence-title">${icon('file')} ${esc(T.licence.title)}</h2>
        <span class="pill pill--outline">${esc(T.licence.tag)}</span>
      </header>
      <div class="licence-card__grid">
        <div class="licence-card__identity">
          <p class="field-label">${esc(T.licence.nameLabel)} <span class="field-label__note">· ${esc(T.licence.nameNote)}</span></p>
          <p class="licence-card__name">${esc(PHARMACY.name)}</p>
          <p class="field-label">${esc(T.licence.holderLabel)}</p>
          <p class="licence-card__holder">${esc(PHARMACY.holder)}</p>
        </div>
        <div class="licence-card__numbers">
          <p class="field-label">${esc(T.licence.numbersLabel)}</p>
          <ul class="licence-list">
            ${licenceRows}
          </ul>
        </div>
      </div>
      <div class="licence-card__address">
        <span class="licence-card__pin" aria-hidden="true">${icon('pin')}</span>
        <div>
          <p class="field-label">${esc(T.licence.addressLabel)}</p>
          <address class="licence-card__addr">${esc(PHARMACY.addressFull)}</address>
        </div>
      </div>
    </article>

    <div class="hero__cta">
      <a class="btn btn--primary btn--lg" href="#price-list">${esc(T.hero.ctaPrimary)}</a>
      <a class="btn btn--ghost btn--lg" href="#stock">${esc(T.hero.ctaGhost)}</a>
      <a class="btn btn--text btn--lg" href="${ctx.to('order', lang)}">${esc(T.hero.ctaText)} ${icon('arrow-right')}</a>
    </div>
    <p class="hero__fine">${icon('check')} ${esc(T.hero.fine)}</p>
  </div>
</section>`;

  /* ---------------------------------------------------------------- */
  /* Record strip (logo-wall pattern, honest record facts)             */
  /* ---------------------------------------------------------------- */

  const stripVars = {
    pharmacists: PHARMACISTS.length,
    stock: counts.total,
    prices: priceCount,
    phone: PHARMACY.phoneDisplay,
  };
  const stripHashes = ['licence', 'pharmacists', 'stock', 'price-list', 'poster', 'corrections'];
  const stripItems = T.strip.items
    .map(
      (item, i) =>
        `<li class="strip__cell"><a class="strip__item" href="${ctx.to('record', lang, stripHashes[i])}"><span class="strip__title">${esc(fill(item.title, stripVars))}</span><span class="strip__sub">${esc(fill(item.sub, stripVars))}</span></a></li>`,
    )
    .join('\n        ');

  const strip = `<section class="strip" aria-label="${esc(T.strip.ariaLabel)}">
  <div class="container">
    <ul class="strip__grid">
        ${stripItems}
    </ul>
  </div>
</section>`;

  /* ---------------------------------------------------------------- */
  /* Pharmacists                                                       */
  /* ---------------------------------------------------------------- */

  const pharmacistCards = PHARMACISTS.map((p) => {
    const role = T.pharmacists.roles[p.roleKey];
    const alt = fill(T.pharmacists.photoAlt, { name: p.name, role });
    const consent = fill(T.pharmacists.consentTemplate, { date: isoToShort(p.consentISO, lang) });
    return `<article class="pharmacist-card">
          <div class="pharmacist-card__photo">
            <img src="${ctx.asset(p.photo)}" width="${p.photoWidth}" height="${p.photoHeight}" alt="${esc(alt)}" loading="lazy" decoding="async">
          </div>
          <div class="pharmacist-card__body">
            <span class="pill pill--soft">${esc(role)}</span>
            <h3 class="pharmacist-card__name">${esc(p.name)}</h3>
            <p class="field-label">${esc(T.pharmacists.regLabel)}</p>
            <p class="pharmacist-card__reg">${esc(p.regNo)}</p>
            <p class="pharmacist-card__consent">${icon('check')} ${esc(consent)}</p>
            <p class="pharmacist-card__photo-note">${esc(T.demo.photoNote)}</p>
          </div>
        </article>`;
  }).join('\n        ');

  const pharmacists = `<section class="section section--pharmacists" id="pharmacists" aria-labelledby="pharmacists-title">
  <div class="container split">
    <div class="split__copy reveal">
      <p class="eyebrow"><span class="eyebrow__num">${esc(T.pharmacists.eyebrowNum)}</span> ${esc(T.pharmacists.eyebrow)}</p>
      <h2 class="h2" id="pharmacists-title">${esc(T.pharmacists.title)}</h2>
      <p class="lede">${esc(T.pharmacists.lede)}</p>
      <p class="body-copy">${esc(T.pharmacists.body)}</p>
      <p class="note-line">${icon('check')} <span>${esc(T.pharmacists.consentNote)}</span></p>
      <a class="text-link" href="${ctx.to('order', lang, 'direction-1')}">${esc(T.pharmacists.orderLink)} ${icon('arrow-right')}</a>
    </div>
    <div class="split__panel reveal">
      <div class="panel panel--marigold pharmacist-panel" role="group" aria-label="${esc(T.pharmacists.panelLabel)}">
        <div class="pharmacist-grid">
        ${pharmacistCards}
        </div>
        <p class="panel__note">${icon('info')} ${esc(T.pharmacists.photoDisclaimer)}</p>
      </div>
    </div>
  </div>
</section>`;

  /* ---------------------------------------------------------------- */
  /* Weekly stock                                                      */
  /* ---------------------------------------------------------------- */

  const stockRows = STOCK.map((item) => {
    const statusLabel = T.stock.status[item.status];
    return `<tr data-stock-row data-status="${item.status}" data-search="${esc(stockHaystack(item, D))}">
                <td class="stock-item"><span class="stock-item__name">${esc(item.name)}</span><span class="stock-item__form">${esc(item.form[lang])}</span></td>
                <td class="stock-cat">${esc(T.stock.categories[item.category])}</td>
                <td class="stock-status"><span class="status status--${item.status}"><span class="status__dot" aria-hidden="true"></span>${esc(statusLabel)}</span></td>
              </tr>`;
  }).join('\n              ');

  const stockCaption = fill(T.stock.tableCaption, {
    total: counts.total,
    updated: stockUpdatedLong,
    next: stockNextLong,
  });

  const stockFilterButtons = [
    ['all', T.stock.filterAll, counts.total, null],
    ['in', T.stock.status.in, counts.in, 'in'],
    ['low', T.stock.status.low, counts.low, 'low'],
    ['out', T.stock.status.out, counts.out, 'out'],
  ]
    .map(([value, label, count, dot]) =>
      dot
        ? `<button type="button" class="chip chip--filter" data-stock-status="${value}" aria-pressed="false"><span class="chip__dot chip__dot--${dot}" aria-hidden="true"></span>${esc(label)} <span class="chip__count">${count}</span></button>`
        : `<button type="button" class="chip chip--filter is-active" data-stock-status="${value}" aria-pressed="true">${esc(label)} <span class="chip__count">${count}</span></button>`,
    )
    .join('\n            ');

  const stock = `<section class="section section--stock" id="stock" aria-labelledby="stock-title">
  <div class="container">
    <div class="section-head section-head--split">
      <div class="section-head__main reveal">
        <p class="eyebrow"><span class="eyebrow__num">${esc(T.stock.eyebrowNum)}</span> ${esc(T.stock.eyebrow)}</p>
        <h2 class="h2" id="stock-title">${esc(T.stock.title)}</h2>
      </div>
      <div class="section-head__aside reveal">
        <p class="lede">${esc(T.stock.lede)}</p>
        <div class="date-row">
          <div class="date-chip">
            ${icon('calendar', 'date-chip__icon')}
            <span class="date-chip__text"><span class="date-chip__label">${esc(T.stock.lastUpdated)}</span><strong class="date-chip__value">${esc(stockUpdatedLong)}</strong></span>
          </div>
          <div class="date-chip">
            ${icon('refresh', 'date-chip__icon')}
            <span class="date-chip__text"><span class="date-chip__label">${esc(T.stock.nextRefresh)}</span><strong class="date-chip__value">${esc(stockNextLong)}</strong></span>
          </div>
        </div>
      </div>
    </div>

    <div class="panel panel--sky stock-panel reveal" data-stock-root>
      <div class="panel__head">
        <p class="stock-notice">${icon('info', 'stock-notice__icon')}<span>${fill(T.stock.indicativeHtml, { phoneLink })}</span></p>
        <ul class="stock-summary" aria-label="${esc(T.stock.summaryLabel)}">
          <li><span class="status status--in"><span class="status__dot" aria-hidden="true"></span>${esc(fill(T.stock.countIn, { n: counts.in }))}</span></li>
          <li><span class="status status--low"><span class="status__dot" aria-hidden="true"></span>${esc(fill(T.stock.countLow, { n: counts.low }))}</span></li>
          <li><span class="status status--out"><span class="status__dot" aria-hidden="true"></span>${esc(fill(T.stock.countOut, { n: counts.out }))}</span></li>
        </ul>
      </div>

      <div class="ui-card stock-card">
        <div class="toolbar" data-stock-tools hidden>
          <div class="search">
            <label class="sr-only" for="stock-search">${esc(T.stock.searchLabel)}</label>
            ${icon('search', 'search__icon')}
            <input class="search__input" id="stock-search" type="search" placeholder="${esc(T.stock.searchPlaceholder)}" autocomplete="off" spellcheck="false" data-stock-search aria-controls="stock-table">
          </div>
          <div class="chips" role="group" aria-label="${esc(T.stock.filtersLabel)}" data-stock-chips>
            ${stockFilterButtons}
          </div>
        </div>
        <div class="toolbar__meta">
          <p class="result-count" role="status" aria-live="polite" data-stock-count data-count-template="${esc(T.stock.countTemplate)}">${esc(fill(T.stock.countTemplate, { shown: counts.total, total: counts.total }))}</p>
          <button type="button" class="link-btn" data-stock-clear hidden>${esc(T.stock.clearFilters)}</button>
        </div>
        <noscript><p class="noscript-note">${icon('info')} ${esc(T.stock.noScript)}</p></noscript>
        <div class="table-scroll" data-table-scroll data-scroll-label="${esc(T.stock.eyebrow)}">
          <table class="data-table stock-table" id="stock-table">
            <caption class="sr-only">${esc(stockCaption)}</caption>
            <thead>
              <tr>
                <th scope="col" class="stock-th-item">${esc(T.stock.colItem)}</th>
                <th scope="col" class="stock-th-cat">${esc(T.stock.colCategory)}</th>
                <th scope="col" class="stock-th-status">${esc(T.stock.colStatus)}</th>
              </tr>
            </thead>
            <tbody>
              ${stockRows}
            </tbody>
          </table>
        </div>
        <div class="empty-state" data-stock-empty data-empty-template="${esc(T.stock.emptyBody)}" hidden>
          <span class="empty-state__icon" aria-hidden="true">${icon('search')}</span>
          <p class="empty-state__title">${esc(T.stock.emptyTitle)}</p>
          <p class="empty-state__body" data-empty-body>${esc(fill(T.stock.emptyBody, { total: counts.total }))}</p>
          <button type="button" class="btn btn--ghost btn--sm" data-stock-clear>${esc(T.stock.clearFilters)}</button>
        </div>
      </div>

      <div class="panel__foot">
        <p>${icon('info')} ${esc(T.stock.footnote)}</p>
        <p><span class="pill pill--ink">${esc(T.common.sampleData)}</span> ${esc(T.demo.stockNote)}</p>
      </div>
    </div>
  </div>
</section>`;

  /* ---------------------------------------------------------------- */
  /* Hospital price list                                               */
  /* ---------------------------------------------------------------- */

  const priceRows = PRICES.map((row) => {
    const m = esc(row.manufacturer);
    const b = esc(row.brand);
    const g = esc(row.generic);
    const ptr = esc(inr(row.ptr));
    const ptc = esc(inr(row.ptc));
    return `<tr data-price-row data-search="${esc(priceHaystack(row))}">
                <td class="p-manu" data-label="${esc(T.price.cols.manufacturer)}"><span class="cell-label" aria-hidden="true">${esc(T.price.cols.manufacturer)}</span><span class="cell-value">${m}</span></td>
                <td class="p-brand" data-label="${esc(T.price.cols.brand)}"><span class="cell-label" aria-hidden="true">${esc(T.price.cols.brand)}</span><span class="cell-value">${b}</span></td>
                <td class="p-generic" data-label="${esc(T.price.cols.generic)}"><span class="cell-label" aria-hidden="true">${esc(T.price.cols.generic)}</span><span class="cell-value">${g}</span></td>
                <td class="p-ptr num" data-label="${esc(T.price.cols.ptr)}"><span class="cell-label" aria-hidden="true">${esc(T.price.cols.ptr)}</span><span class="cell-value">${ptr}</span></td>
                <td class="p-ptc num" data-label="${esc(T.price.cols.ptc)}"><span class="cell-label" aria-hidden="true">${esc(T.price.cols.ptc)}</span><span class="cell-value">${ptc}</span></td>
              </tr>`;
  }).join('\n              ');

  const priceCaption = fill(T.price.tableCaption, { total: priceCount, date: priceEffectiveLong });

  const price = `<section class="section section--price" id="price-list" aria-labelledby="price-title">
  <div class="container">
    <div class="section-head section-head--split">
      <div class="section-head__main reveal">
        <p class="eyebrow"><span class="eyebrow__num">${esc(T.price.eyebrowNum)}</span> ${esc(T.price.eyebrow)}</p>
        <h2 class="h2" id="price-title">${esc(T.price.title)}</h2>
      </div>
      <div class="section-head__aside reveal">
        <p class="lede">${esc(T.price.lede)}</p>
      </div>
    </div>

    <div class="defs reveal">
      <article class="def-card def-card--ptr">
        <div class="def-card__head">
          <span class="pill pill--blue">${esc(T.price.ptrPill)}</span>
          <h3 class="def-card__title">${esc(T.price.ptrTitle)}</h3>
        </div>
        <p class="def-card__text">${esc(T.price.ptrDef)}</p>
      </article>
      <article class="def-card def-card--ptc">
        <div class="def-card__head">
          <span class="pill pill--ink">${esc(T.price.ptcPill)}</span>
          <h3 class="def-card__title">${esc(T.price.ptcTitle)}</h3>
        </div>
        <p class="def-card__text">${esc(T.price.ptcDef)}</p>
      </article>
    </div>
    <p class="defs-note reveal">${icon('info')} ${fill(T.price.defNote, { orderHref: ctx.to('order', lang) })}</p>

    <div class="price-meta reveal">
      <div class="date-chip">
        ${icon('calendar', 'date-chip__icon')}
        <span class="date-chip__text"><span class="date-chip__label">${esc(T.price.effective)}</span><strong class="date-chip__value">${esc(priceEffectiveLong)}</strong></span>
      </div>
      <p class="price-meta__notes"><span class="pill pill--peach">${esc(T.common.sampleData)}</span> <span>${esc(T.demo.priceNote)} ${esc(T.price.perPack)}</span></p>
    </div>

    <div class="card price-card reveal" data-price-root>
      <div class="toolbar" data-price-tools hidden>
        <div class="search">
          <label class="sr-only" for="price-search">${esc(T.price.searchLabel)}</label>
          ${icon('search', 'search__icon')}
          <input class="search__input" id="price-search" type="search" placeholder="${esc(T.price.searchPlaceholder)}" autocomplete="off" spellcheck="false" data-price-search aria-controls="price-table">
        </div>
        <button type="button" class="link-btn" data-price-clear hidden>${esc(T.price.clearSearch)}</button>
      </div>
      <div class="toolbar__meta">
        <p class="result-count" role="status" aria-live="polite" data-price-count data-count-template="${esc(T.price.countTemplate)}">${esc(fill(T.price.countTemplate, { shown: priceCount, total: priceCount }))}</p>
      </div>
      <p class="scroll-hint" data-price-hint hidden>${icon('arrow-right')} ${esc(T.price.scrollHint)}</p>
      <div class="table-scroll" data-table-scroll data-scroll-label="${esc(T.price.eyebrow)}">
        <table class="data-table price-table" id="price-table">
          <caption class="sr-only">${esc(priceCaption)}</caption>
          <thead>
            <tr>
              <th scope="col">${thLabel(T.price.cols.manufacturer)}</th>
              <th scope="col">${thLabel(T.price.cols.brand)}</th>
              <th scope="col">${thLabel(T.price.cols.generic)}</th>
              <th scope="col" class="num">${thLabel(T.price.cols.ptr)}</th>
              <th scope="col" class="num">${thLabel(T.price.cols.ptc)}</th>
            </tr>
          </thead>
          <tbody>
              ${priceRows}
          </tbody>
        </table>
      </div>
      <div class="empty-state" data-price-empty data-empty-template="${esc(T.price.emptyBody)}" hidden>
        <span class="empty-state__icon" aria-hidden="true">${icon('search')}</span>
        <p class="empty-state__title">${esc(T.price.emptyTitle)}</p>
        <p class="empty-state__body" data-empty-body>${esc(fill(T.price.emptyBody, { total: priceCount }))}</p>
        <button type="button" class="btn btn--ghost btn--sm" data-price-clear>${esc(T.price.clearSearch)}</button>
      </div>
    </div>
    <p class="table-note reveal">${icon('info')} ${esc(T.price.footnote)}</p>
  </div>
</section>`;

  /* ---------------------------------------------------------------- */
  /* Counter poster (midnight panel)                                   */
  /* ---------------------------------------------------------------- */

  const poster = `<section class="section section--poster" id="poster" aria-labelledby="poster-title">
  <div class="container">
    <div class="midnight reveal">
      <div class="midnight__copy">
        <p class="eyebrow eyebrow--light"><span class="eyebrow__num">${esc(T.posterSec.eyebrowNum)}</span> ${esc(T.posterSec.eyebrow)}</p>
        <h2 class="h2 h2--light" id="poster-title">${esc(T.posterSec.title)}</h2>
        <p class="midnight__body">${esc(T.posterSec.body)}</p>
        <ul class="chip-list">
          ${T.posterSec.chips.map((c) => `<li class="chip-list__item">${icon('check')} ${esc(c)}</li>`).join('\n          ')}
        </ul>
        <div class="midnight__cta">
          <a class="btn btn--white btn--lg" href="${ctx.to('poster', lang)}">${esc(T.posterSec.ctaPoster)} ${icon('arrow-up-right')}</a>
          <a class="btn btn--text-light btn--lg" href="${ctx.asset(ASSETS.posterPdf[lang])}" type="application/pdf">${icon('download')} ${esc(T.posterSec.ctaPdf)} <span class="btn__meta">A4 · PDF</span></a>
        </div>
        <p class="midnight__also">${esc(T.posterSec.otherLabel)} <a href="${ctx.to('poster', otherLang)}"${otherLang === 'hi' ? ' lang="hi"' : ''}>${esc(T.posterSec.otherPoster)}</a> <span aria-hidden="true">·</span> <a href="${ctx.asset(ASSETS.posterPdf[otherLang])}" type="application/pdf"${otherLang === 'hi' ? ' lang="hi"' : ''}>${esc(T.posterSec.otherPdf)}</a></p>
        <p class="midnight__tip">${icon('info')} ${esc(T.posterSec.tip)} ${esc(T.posterSec.demoNote)}</p>
      </div>
      <figure class="poster-preview">
        <div class="poster-preview__frame">
          <img src="${ctx.asset(ASSETS.posterPreview[lang])}" width="${ASSETS.posterPreviewWidth}" height="${ASSETS.posterPreviewHeight}" alt="${esc(T.posterSec.previewAlt)}" loading="lazy" decoding="async">
        </div>
        <figcaption class="poster-preview__caption">${icon('qr')} ${esc(T.posterSec.caption)}</figcaption>
      </figure>
    </div>
  </div>
</section>`;

  /* ---------------------------------------------------------------- */
  /* Corrections (coral panel)                                         */
  /* ---------------------------------------------------------------- */

  const corrections = `<section class="section section--corrections" id="corrections" aria-labelledby="corrections-title">
  <div class="container">
    <div class="coral reveal">
      <div class="coral__copy">
        <p class="eyebrow eyebrow--dark"><span class="eyebrow__num">${esc(T.corrections.eyebrowNum)}</span> ${esc(T.corrections.eyebrow)}</p>
        <h2 class="h2" id="corrections-title">${esc(T.corrections.title)}</h2>
        <p class="coral__body">${esc(T.corrections.body)}</p>
        <h3 class="coral__subtitle">${esc(T.corrections.reportTitle)}</h3>
        <ul class="report-grid">
          ${T.corrections.reportItems.map((r) => `<li class="report-grid__item">${icon('check')} <span>${esc(r)}</span></li>`).join('\n          ')}
        </ul>
      </div>
      <div class="contact-card">
        <p class="field-label">${esc(T.corrections.phoneLabel)}</p>
        <a class="contact-card__phone" href="${PHARMACY.phoneHref}" aria-label="${esc(fill(T.corrections.phoneAria, { phone: PHARMACY.phoneDisplay }))}">${esc(PHARMACY.phoneDisplay)}</a>
        <p class="contact-card__hours">${icon('clock')} ${esc(hours)}</p>
        <hr class="contact-card__rule">
        <p class="field-label">${esc(T.corrections.emailLabel)}</p>
        <a class="contact-card__email" href="mailto:${PHARMACY.email}">${icon('mail')} ${esc(PHARMACY.email)}</a>
        <p class="contact-card__note">${esc(T.corrections.emailNote)}</p>
        <p class="contact-card__demo">${icon('info')} ${esc(T.demo.placeholderNote)}</p>
      </div>
    </div>
  </div>
</section>`;

  /* ---------------------------------------------------------------- */
  /* Order band                                                        */
  /* ---------------------------------------------------------------- */

  const orderBand = `<section class="section section--band" aria-labelledby="order-band-title">
  <div class="container">
    <div class="order-band reveal">
      <div class="order-band__copy">
        <p class="eyebrow">${esc(T.orderBand.eyebrow)}</p>
        <h2 class="h3" id="order-band-title">${esc(T.orderBand.title)}</h2>
        <p class="body-copy">${esc(T.orderBand.body)}</p>
      </div>
      <div class="order-band__cta">
        <span class="pill pill--peach">${esc(T.orderBand.pill)}</span>
        <a class="btn btn--ghost btn--lg" href="${ctx.to('order', lang)}">${esc(T.orderBand.cta)} ${icon('arrow-right')}</a>
      </div>
    </div>
  </div>
</section>`;

  return `${head({
    lang,
    page: 'record',
    ctx,
    title: T.meta.record.title,
    description: T.meta.record.description,
    bodyClass: 'page-record',
  })}
${sprite()}
${header(ctx)}
<main id="main">
${hero}
${strip}
${pharmacists}
${stock}
${price}
${poster}
${corrections}
${orderBand}
</main>
${footer(ctx)}
<script src="${ctx.asset('assets/js/site.js')}" defer></script>
<script src="${ctx.asset('assets/js/record.js')}" defer></script>
</body>
</html>
`;
}
