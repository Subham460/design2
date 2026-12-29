# Acceptance checklist — design2

Release gate copied from
[`up-pharmacy-requirements/requirements/acceptance-checklist.md`](https://github.com/Subham460/up-pharmacy-requirements/blob/main/requirements/acceptance-checklist.md)
and ticked with evidence from the generated site. Re-run the commands in
[Testing](#testing) against the production URL for release sign-off.

**Test viewports covered by automated QA:** 1440×900, 1280×900, 1024×768, 961×900, 820×900,
768×900, 600×900, 390×844, 360×800, 320×700.

---

## A. Public access and scope (R1)

- [x] Production URL loads the public record in a private window with no login, OTP, prompt or
      app install. No auth code, forms, cookies or storage calls exist; QA loads every page in a
      fresh browser context.
- [x] No marketing/agency landing page, sales copy or enquiry form sits in front of the record.
      Root `/design2/` is a tiny redirect page to `/pharmacy/` (tested with hash preservation);
      QA asserts zero `<form>` elements.
- [x] No patient data, cookies, analytics or third-party tracking scripts are present. QA
      inspects every request and fails on any external origin; no `document.cookie`/storage writes.
- [x] Viewing the record requires no third-party network calls. All fonts, CSS, JS, images and
      PDFs are same-origin; QA asserts no third-party script/style/image URLs and all font
      requests resolve 200 from `assets/fonts/neo/`.

## B. Licence details above the fold (R2)

- [x] Pharmacy name matches the licence: **Awadh Hospital Pharmacy** (`#licence`, hero).
- [x] Licence holder visible: **Smt. Meera Srivastava**.
- [x] All applicable licence numbers visible in full, labelled by form: Form 20
      `LKO/20/2026/01847`, Form 21 `LKO/21/2026/01848`, Form 20F `LKO/20F/2026/01849`.
- [x] Full licensed premises address visible: Shop No. G-04, Ground Floor, Awadh Multispeciality
      Hospital, Sector 14, Gomti Nagar, Lucknow, Uttar Pradesh 226010.
- [x] All four items are inside the first 390×844 viewport without scrolling. Asserted in
      `tools/verify/qa.mjs` (`licence card`, name, holder, all 3 numbers, address inside viewport)
      and captured in `qa-output/screens/{en,hi}-record-390-top.png`.
- [x] All four items are inside the first 1440×900 viewport without scrolling. Same assertions;
      `qa-output/screens/{en,hi}-record-1440-top.png`.
- [x] Licence details are not behind a tab, modal, accordion or "show more". Rendered in the
      static HTML hero card; QA asserts no tab widgets.

## C. Pharmacists (R3)

- [x] Every appointed pharmacist is listed: 2 cards (`#pharmacists`), asserted against
      `PHARMACISTS`.
- [x] Each entry shows name, role, full State Pharmacy Council registration number and photo:
      Dr. Ananya Tripathi (`UP/SPC/2014/04821`, Pharmacist-in-charge) and Rohan Srivastava
      (`UP/SPC/2018/11276`, Hospital Pharmacist).
- [x] Photos have descriptive alt text (name + role + illustrative note) and preserve their
      640×800 aspect ratio; QA checks 2 loaded photos and alt language.
- [x] Consent dates are recorded on each card (14 Aug 2026 / 2 Sep 2026) and photos are labelled
      **Illustrative stock photo** (demo mode) in the card and README.
- [x] Pharmacist block is readable on mobile without horizontal scrolling (all widths, 320px+).

## D. Weekly stock (R4, R5)

- [x] Last-updated date visible with day + date: **Monday, 28 December 2026** (Hindi: सोमवार,
      28 दिसंबर 2026).
- [x] Next-refresh date visible: **Monday, 4 January 2027** (weekly cadence).
- [x] Every item shows a text status — In stock / Low stock / Out of stock — never colour alone;
      QA verifies every row has a localized text status in both languages.
- [x] Status counts match the data: 28 items = 20 in, 6 low, 2 out (asserted in QA and at build).
- [x] The phrase **"indicative — please call to confirm"** (Hindi: "यह जानकारी सांकेतिक है —
      पुष्टि के लिए कृपया फोन करें") appears next to the list with a `tel:` phone number.
- [x] Search and status filters work: 28 rows on load, filter counts 28/20/6/2, search results
      match data, no-match empty state is visible, clear restores 28 rows and returns focus; QA
      runs the full interaction matrix in English and Hindi.
- [x] Demo stock data labelled demonstration/sample data (stock notice + `Sample data` pill).
- [x] All 28 rows are visible with JS enabled; before any search the full list is shown; without
      JS all 28 rows remain in the static HTML with a localized `<noscript>` notice.

## E. Hospital price list (R6)

- [x] Five columns use the exact required labels: **Manufacturer name**, **Brand name**,
      **Generic drug name**, **PTR: Price to Retail (Hospital)**, **PTC: Price to Consumer**
      (asserted column-by-column in both languages).
- [x] The PTR and PTC definitions from the order appear on the page (`#price-list` definition
      cards, in Hindi too).
- [x] Effective date visible: **Monday, 28 December 2026** (from `META.priceEffectiveISO`).
- [x] Demo price list has 20 rows and matches `tools/data.mjs` (build-time and QA assertions).
- [x] Prices show in INR with 2 decimals and Indian grouping (e.g. `₹1,280.00`), formatted by
      `tools/lib.mjs`; QA validates every cell.
- [x] At 390px the table restacks legibly; each value's label is **in the DOM**
      (`.cell-label` real elements, 100/100 labels visible per language), not CSS `::before`.
- [x] Table has a visually-hidden `<caption>`, `<th scope="col">` headers, and any scroll region
      is keyboard-focusable and labelled (`tabindex="0"`, `aria-label`); QA asserts both.
- [x] Demo price data is labelled fictional sample data and not an offer.

## F. Counter URL, QR and poster (R7)

- [x] Poster prints on **one A4 portrait page** at 100% with no clipped content
      (`@page poster { size: A4 portrait; margin: 0 }`, sheet 210mm × 297mm; PDF 1 page,
      594.96 × 841.92 pt).
- [x] Screen toolbar and site chrome are hidden in print (`@media print`, `.no-print`); QA
      verifies print displays are `none` and sheet is unscaled.
- [x] Poster shows the full URL (`https://subham460.github.io/design2/pharmacy/`), QR code,
      pharmacy name, all licence numbers, full address, corrections phone, "what you can check"
      list — in English and Hindi.
- [x] QR in the checked-in PNG and SVG decodes to
      `https://subham460.github.io/design2/pharmacy/` (zxing-cpp, `check_assets.py`).
- [x] QR in the rendered poster page (`qa-output/poster-{en,hi}.png`) decodes to the same URL.
- [x] QR in both prebuilt PDFs (150 dpi render) decodes to the same URL; both PDFs are 1 page A4.
- [x] Printed poster footer/legal line is legible: light text on the ink block with
      `print-color-adjust: exact`; verified visually and by PDF checks.
- [x] `assets/img/poster-preview-en.webp` and `poster-preview-hi.webp` exist, are referenced on
      the record page with explicit dimensions, and are regenerated from the current PDFs.

## G. Corrections and updates (R5, R8)

- [x] Corrections phone `+91 90000 00000` is visible on the record page (`#corrections`, stock
      notice, header mobile menu) and footer as `tel:+919000000000` links (QA requires ≥3 per
      record page); the poster and PDFs print the same number.
- [x] Corrections hours shown: Monday–Saturday, 9:00 am – 6:00 pm (Hindi localized).
- [x] Copy explains the number can confirm stock before travelling and report wrong licence,
      pharmacist, stock or price details.
- [x] Placeholder demo number is labelled as placeholder/illustrative and documented in README.
- [x] Dates on page match `tools/data.mjs`; QA asserts the rendered dates equal the localized
      `META` dates in both languages. No hard-coded future/stale dates outside the data file.

## H. Demo integrity (R9)

- [x] Demo record carries a visible **Demonstration record** label near the top (hero pill) and
      in the footer; sample-data pills sit on stock and price list.
- [x] Fictional pharmacy disclosure present (footer and record copy; not a real pharmacy).
- [x] Photos are labelled illustrative in the page ("Illustrative stock photo") and README.
- [x] Placeholder contacts (`+91 90000 00000`, `records@awadhpharmacy.in`, `wa.me/919000000000`)
      listed in README.
- [x] Order page labels itself a reference transcript / convenience copy, says the signed
      original prevails, and disclaims government affiliation in both languages.

## I. Hindi language support (R10)

- [x] Visible, keyboard-accessible language switcher on every page, showing the active language
      (`aria-current="true"`); QA asserts 2 links with 1 current on every page.
- [x] Switching keeps the visitor on the equivalent page and `#hash`; both languages are
      shareable (separate `/hi/` URLs, hreflang alternates, sitemap entries); no browser-language
      redirect trap. QA clicks the switch on every page and checks hash preservation.
- [x] All P0 content is present in Hindi: licence/identity labels, pharmacist headings/roles,
      stock headings/dates/statuses, indicative notice, price-list headings + all five columns +
      PTR/PTC definitions, corrections, demo disclaimers. QA checks required P0 strings and
      rejects leftover English P0 labels/months on Hindi pages.
- [x] Hindi `<title>`/meta description localized; `lang="hi"` on Hindi pages and `lang="en-IN"`
      on English pages (QA asserts `html lang` and Devanagari title/description).
- [x] Official identifiers stay as printed (pharmacy name/address, licence numbers, pharmacist
      names/registration numbers, manufacturer/brand/generic names, URL, phone); only labels and
      explanations are translated.
- [x] Self-hosted Noto Sans Devanagari fallback (SIL OFL) in `assets/fonts/neo/`; QA asserts the
      Devanagari woff2 is requested, loads with HTTP 200, and `document.fonts` covers Devanagari.
      Visual checks in `qa-output/screens/hi-*` show correct conjuncts, matras, ₹ and digits;
      poster PDFs render Devanagari correctly.
- [x] No third-party font/CDN request is made (QA fails on any external request).
- [x] Hindi dates use Hindi month names and Devanagari digits where applicable (`28 दिसंबर 2026`);
      prices keep Indian grouping and 2 decimals with `₹`; QA checks caption/dates and table
      formatting.
- [x] No overflow/clipping/overlap at 320–1440px on any Hindi page; Devanagari line-height
      overrides are in place; QA covers all viewports.
- [x] Hindi counter poster + PDF available; QR, URL, licence numbers and phone identical to the
      English variant; both PDFs 1 page A4 and QR-decoded.
- [x] Order wording stays verbatim English on the Hindi page; surrounding labels/notes are in
      Hindi and the transcript is labelled a convenience transcript, not an official translation.
- [x] Automated Hindi proof exists in `tools/verify/qa.mjs` (P0 strings, counts, exact price
      headers, statuses, dates, photos, controls, no-English leakage, axe, print, PDF).

## J. Engineering and quality gates

- [x] No horizontal overflow at any test viewport (`scrollWidth <= clientWidth + 1` asserted on
      every page/language/viewport).
- [x] No console errors or unhandled page errors on any page; no failed requests.
- [x] No broken images, including lazy-loaded pharmacist photos (QA forces eager/waits before
      checking).
- [x] Every internal link, anchor, asset, QR, PDF and font resolves (local QA crawls all pages,
      CSS `url()`, inline SVG `<use>` targets, fragments; live QA repeats on production). Old v1
      asset paths return 404 and are not referenced.
- [x] One `<h1>` per page; landmarks `header`/`nav`/`main`/`footer`; skip link is the first Tab
      stop, becomes visible, and moves focus to `#main`.
- [x] Mobile menu opens via keyboard Enter, closes on Escape (focus returns to toggle) and on
      link click; outside click closes; `aria-expanded` updates; header children do not overlap
      at 961px or any width.
- [x] Keyboard focus is visible (`:focus-visible` 3px ring token); interactive controls have
      accessible names; no keyboard traps.
- [x] axe-core (WCAG 2 A/AA + best-practice) reports no serious/critical violations on all pages
      at 1440 and 390, in English and Hindi. No contrast exception is needed in this design.
- [x] `prefers-reduced-motion` disables reveal transitions and makes every reveal visible
      (asserted in QA); content is never hidden without JS.
- [x] Order transcript print: 3 A4 pages, site chrome hidden, mobile table stacking does not
      leak into print (`@media screen` scoping), numbered badges print as plain text with no
      clipped artifacts, callouts/tables avoid page breaks, running labels in Devanagari on the
      Hindi version. Inspected in `qa-output/order-{en,hi}.pdf` and QA/asset checks.
- [x] QR destination matches the canonical live URL; README documents how to regenerate QR,
      previews and PDFs when the URL changes.
- [x] Deployment source `main` and mirror `gh-pages` are in sync, Pages status `built`; all pages
      verified live (see sign-off).

---

## Evidence commands

```bash
npm run build          # regenerates HTML from tools/ (zero dependencies)
npm run qa             # browser QA: 1953 checks, writes qa-output/
npm run qa:assets      # QR/PDF/preview/print/screenshot checks (reads qa-output/)
npm run qa:all         # both suites
```

Latest local result: `npm run qa` → **1953 passed, 0 failed**;
`npm run qa:assets` → **106 passed, 0 failed**. Reports: `qa-output/qa-report.json`,
`qa-output/screens/` (32 screenshots), `qa-output/order-{en,hi}.pdf`,
`qa-output/poster-{en,hi}-print.pdf`.

Production run (29 December 2026, against https://subham460.github.io/design2/):
`node tools/verify/qa.mjs --url https://subham460.github.io/design2/` → **1950 passed, 0 failed**
(`qa-output/prod/qa-report.json`); `python3 tools/verify/check_assets.py --url
https://subham460.github.io/design2/` → **152 passed, 0 failed** (includes live asset fetches).

## Sign-off

| Field | Value |
|-------|-------|
| Release / commit | `1aaacb6` (main + gh-pages mirror) |
| Tested URL | https://subham460.github.io/design2/pharmacy/ |
| Tester / date | design2 build QA — 29 December 2026 |
| QR decoded string | `https://subham460.github.io/design2/pharmacy/` |
| Known deviations (with reason) | Self-hosted fonts instead of Google Fonts (no third-party requests); Noto Sans Devanagari added for Hindi (R10); light mode only (default); no tabs/dialogs because required content is never gated; Hindi PDF Devanagari extraction is imperfect though rendering is correct. |
