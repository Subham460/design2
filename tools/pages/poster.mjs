import { head, slimHeader, footer, sprite, icon, doodle, brandMarkSVG } from '../components.mjs';
import { esc, fill, isoToDayMonth } from '../lib.mjs';

/* A4 counter poster artwork. Shared by the poster page and the PDF builder. */
export function posterDoc(ctx) {
  const { data, lang } = ctx;
  const { PHARMACY, ASSETS, SITE } = data;
  const T = ctx.d.posterDoc;
  const other = lang === 'en' ? 'hi' : 'en';
  const url = SITE.canonicalRecordUrl;
  const licences = PHARMACY.licences
    .map(
      (l) => `<li class="poster-licence"><span class="poster-licence__form">${esc(l.form)}</span><span class="poster-licence__no">${esc(l.number)}</span></li>`,
    )
    .join('\n          ');
  const checks = T.checks
    .map((c) => `<li class="poster-check">${icon('check', 'poster-check__icon')}<span>${esc(c)}</span></li>`)
    .join('\n          ');

  return `<article class="poster-sheet" data-poster-sheet lang="${lang === 'hi' ? 'hi' : 'en-IN'}" aria-label="${esc(ctx.d.posterPage.sheetAria)}">
  <div class="poster-sheet__inner">
    <header class="poster-top">
      <div class="poster-brand">
        ${brandMarkSVG()}
        <div class="poster-brand__text">
          <span class="poster-brand__name">${esc(PHARMACY.name)}</span>
          <span class="poster-brand__sub">${esc(ctx.d.brand.sub)}</span>
        </div>
      </div>
      <span class="poster-top__tag">${icon('file', 'poster-top__tag-icon')} ${esc(T.orderTag)}</span>
    </header>

    <p class="poster-kicker">${esc(T.kicker)}</p>
    <h1 class="poster-headline">${T.headlineHtml}</h1>
    <p class="poster-intro">${esc(T.intro)}</p>

    <section class="poster-cta" aria-labelledby="poster-url-label">
      <div class="poster-cta__url">
        <p class="poster-cta__label" id="poster-url-label">${icon('arrow-right', 'poster-cta__label-icon')} ${esc(T.urlLabel)}</p>
        <p class="poster-url" aria-label="${esc(url)}">
          <span class="poster-url__scheme">https://</span><span class="poster-url__host">${esc(SITE.origin.replace('https://', ''))}</span><span class="poster-url__path">${esc(`${SITE.basePath}/pharmacy/`)}</span>
        </p>
        <p class="poster-cta__note">${icon('check', 'poster-cta__note-icon')} ${esc(T.urlNote)}</p>
        <ul class="poster-chips">
          <li class="poster-chip">${esc(T.chips[0])}</li>
          <li class="poster-chip">${esc(T.chips[1])}</li>
        </ul>
      </div>
      <div class="poster-cta__qr">
        <div class="poster-qr">
          <img src="${ctx.asset(ASSETS.qrPng)}" width="1200" height="1200" alt="${esc(T.qrAlt)}" loading="eager" decoding="sync">
        </div>
        <p class="poster-qr__caption">${esc(T.qrCaption)}</p>
      </div>
    </section>

    <div class="poster-grid">
      <section class="poster-block poster-block--checks" aria-labelledby="poster-check-title">
        <h2 class="poster-block__title" id="poster-check-title">${esc(T.checkTitle)}</h2>
        <ul class="poster-checks">
          ${checks}
        </ul>
      </section>
      <section class="poster-block poster-block--contact" aria-labelledby="poster-contact-title">
        <h2 class="poster-block__title" id="poster-contact-title">${esc(T.correctionsTitle)}</h2>
        <p class="poster-contact__text">${esc(T.correctionsText)}</p>
        <p class="poster-contact__phone"><a href="${PHARMACY.phoneHref}">${esc(PHARMACY.phoneDisplay)}</a></p>
        <p class="poster-contact__hours">${icon('clock', 'poster-contact__icon')} ${esc(T.hoursLabel)}: ${esc(ctx.d.pharmacyHours)}</p>
      </section>
    </div>

    <div class="poster-info">
      <section class="poster-info__cell" aria-labelledby="poster-premises-title">
        <h2 class="poster-info__title">${icon('pin', 'poster-info__icon')} ${esc(T.premisesTitle)}</h2>
        <address class="poster-info__address">${esc(PHARMACY.addressFull)}</address>
      </section>
      <section class="poster-info__cell" aria-labelledby="poster-licences-title">
        <h2 class="poster-info__title">${icon('file', 'poster-info__icon')} ${esc(T.licencesTitle)}</h2>
        <ul class="poster-licences">
          ${licences}
        </ul>
      </section>
    </div>

    <p class="poster-indicative">${icon('phone', 'poster-indicative__icon')}<span>${fill(T.indicativeHtml, { phone: `<a href="${PHARMACY.phoneHref}">${esc(PHARMACY.phoneDisplay)}</a>` })}</span></p>

    <footer class="poster-legal">
      <div class="poster-legal__brand">
        ${doodle('flower', 'poster-legal__flower')}
        <span class="poster-legal__name">${esc(PHARMACY.name)}</span>
        <span class="poster-legal__date">${esc(fill(T.recordDate, { date: isoToDayMonth(PHARMACY.orderDateISO, lang) }))}</span>
      </div>
      <p class="poster-legal__text">${esc(T.legal)}</p>
    </footer>
  </div>
</article>`;
}

export function renderPoster(ctx) {
  const { lang, data, d: T } = ctx;
  const other = lang === 'en' ? 'hi' : 'en';
  const otherName = other === 'hi' ? 'हिंदी' : 'English';
  const P = T.posterPage;
  const DD = T.posterDoc;

  const tips = P.tips.map((t, i) => `<li class="tip"><span class="tip__num">${i + 1}</span><span>${esc(t)}</span></li>`).join('\n        ');

  return `${head({
    lang,
    page: 'poster',
    ctx,
    title: T.meta.poster.title,
    description: T.meta.poster.description,
    bodyClass: 'page-poster',
  })}
${sprite()}
${slimHeader(ctx)}
<main id="main" class="poster-page">
  <div class="container poster-bar no-print">
    <div class="poster-bar__copy">
      <p class="eyebrow">${esc(DD.kicker.split('·')[0].trim())} · A4</p>
      <p class="h3 poster-bar__title">${esc(P.crumb)}</p>
      <p class="poster-bar__note">${icon('info')} ${esc(P.toolbarNote)}</p>
    </div>
    <div class="poster-bar__actions">
      <button class="btn btn--primary" type="button" data-print>${icon('printer')} ${esc(P.print)}</button>
      <a class="btn btn--ghost" href="${ctx.asset(data.ASSETS.posterPdf[lang])}" type="application/pdf" download>${icon('download')} ${esc(P.downloadPdf)}</a>
      <div class="poster-bar__alt">
        <a class="text-link" href="${ctx.to('poster', other)}"${other === 'hi' ? ' lang="hi"' : ''}>${esc(other === 'hi' ? 'हिंदी पोस्टर' : 'English poster')} ${icon('arrow-right')}</a>
        <a class="text-link" href="${ctx.asset(data.ASSETS.posterPdf[other])}" type="application/pdf"${other === 'hi' ? ' lang="hi"' : ''}>${esc(other === 'hi' ? 'हिंदी PDF' : 'English PDF')} ${icon('download')}</a>
      </div>
    </div>
  </div>

  <div class="poster-stage" data-poster-stage>
    ${posterDoc(ctx)}
  </div>

  <div class="container poster-after no-print">
    <div class="poster-after__tips">
      <h2 class="h4">${esc(P.tipsTitle)}</h2>
      <ol class="tips">
        ${tips}
      </ol>
    </div>
    <div class="poster-after__side">
      <p class="demo-note">${icon('info')} ${esc(P.demoNote)}</p>
      <a class="btn btn--ghost" href="${ctx.to('record', lang, 'poster')}">${icon('arrow-right', 'icon icon--flip')} ${esc(P.back)}</a>
    </div>
  </div>
</main>
${footer(ctx)}
<script src="${ctx.asset('assets/js/site.js')}" defer></script>
<script src="${ctx.asset('assets/js/poster.js')}" defer></script>
</body>
</html>
`;
}
