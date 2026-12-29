/* Complete English + Hindi copy for design2.
 * One translation source per string. Templates only read from here.
 * Official identifiers (pharmacy name, address, licence numbers, pharmacist names,
 * registration numbers, manufacturer/brand/generic names, URLs, phones, emails)
 * live in data.mjs and are inserted verbatim into both languages.
 *
 * NOTE for a real launch: have a fluent Hindi reviewer sign off the Hindi copy.
 */

export const I18N = {
  en: {
    meta: {
      record: {
        title: 'Awadh Hospital Pharmacy — Public record, Lucknow',
        description:
          'Public, login-free record of Awadh Hospital Pharmacy, Gomti Nagar, Lucknow: licence details, pharmacists, weekly stock and hospital price list under the UP FDA order dated 1 October 2026. Demonstration record with sample data.',
      },
      poster: {
        title: 'Counter poster — Awadh Hospital Pharmacy public record',
        description:
          'Print-ready A4 counter poster for the Awadh Hospital Pharmacy public record, with the record URL, QR code, licence numbers and corrections phone.',
      },
      order: {
        title: 'The UP FDA order, 1 October 2026 — reference transcript',
        description:
          'Reference transcript of the Food Safety and Drug Administration, Uttar Pradesh order dated 1 October 2026, with a map of where each direction lives on the public record.',
      },
      notFound: {
        title: 'Page not found — Awadh Hospital Pharmacy public record',
        description: 'The page you asked for is not on the Awadh Hospital Pharmacy public record.',
      },
    },

    brand: {
      sub: 'Public record · Gomti Nagar, Lucknow',
      aria: 'Awadh Hospital Pharmacy — public record home',
    },

    pharmacyHours: 'Monday–Saturday · 9:00 am – 6:00 pm',

    nav: {
      primary: 'Primary',
      licence: 'Licence',
      pharmacists: 'Pharmacists',
      stock: 'Stock',
      priceList: 'Price list',
      poster: 'Poster',
      order: 'Order',
      cta: 'Price list',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
      menuTitle: 'Site menu',
    },

    common: {
      skip: 'Skip to main content',
      language: 'Language',
      langEn: 'EN',
      langHi: 'हिं',
      langEnName: 'English',
      langHiName: 'हिंदी',
      langEnAria: 'Read this page in English',
      langHiAria: 'Read this page in Hindi',
      demoPill: 'Demonstration record',
      sampleData: 'Sample data',
      backToTop: 'Back to top',
      clear: 'Clear',
    },

    demo: {
      footer:
        'Demonstration record. Awadh Hospital Pharmacy is a fictional pharmacy; every licence, pharmacist, stock level and price on this site is sample data. Not affiliated with the Government of Uttar Pradesh.',
      stockNote: 'Sample stock data — demonstration only, not a live inventory.',
      priceNote: 'Fictional sample data — not an offer.',
      photoNote: 'Illustrative stock photo',
      placeholderNote: 'Demo placeholder contact — replace with the pharmacy’s own number before going live.',
    },

    hero: {
      eyebrowA: 'Public pharmacy record',
      eyebrowB: 'No login required',
      titleHtml: 'This pharmacy’s record,<br><span class="hl hl--peach">open</span> to everyone.',
      subHtml:
        'Licence, pharmacists, weekly stock and hospital prices — published in the open under the <a href="{orderHref}">UP FDA order dated 1 October 2026</a>.',
      ctaPrimary: 'View hospital price list',
      ctaGhost: 'Check weekly stock',
      ctaText: 'Read the order',
      fine: 'No login · No app · No patient details asked',
    },

    licence: {
      title: 'Licence details',
      tag: 'As on the licence',
      nameLabel: 'Name of the pharmacy',
      nameNote: 'as on licence',
      holderLabel: 'Name of the licence holder',
      numbersLabel: 'Licence numbers',
      addressLabel: 'Licensed premises',
    },

    strip: {
      ariaLabel: 'What this public record covers',
      items: [
        { title: 'Licence', sub: 'Forms 20 · 21 · 20F' },
        { title: 'Pharmacists', sub: '{pharmacists} on record' },
        { title: 'Weekly stock', sub: '{stock} items · every Monday' },
        { title: 'Price list', sub: '{prices} medicines · PTR & PTC' },
        { title: 'Counter poster', sub: 'A4 · QR · English + Hindi' },
        { title: 'Corrections', sub: 'Call {phone}' },
      ],
    },

    pharmacists: {
      eyebrowNum: '02',
      eyebrow: 'Pharmacists',
      title: 'Every pharmacist on record.',
      lede: 'The order asks us to publish the name, registration number and photograph of every pharmacist appointed by the pharmacy.',
      body: 'Both pharmacists appointed at Awadh Hospital Pharmacy are listed here. A photo goes up only after written consent is recorded, and this list is updated whenever someone joins or leaves.',
      consentNote: 'Consent dates are printed on each card.',
      orderLink: 'See the order, Direction 1',
      regLabel: 'State Pharmacy Council registration no.',
      consentTemplate: 'Consent recorded {date}',
      roles: {
        inCharge: 'Pharmacist-in-charge',
        hospital: 'Hospital Pharmacist',
      },
      panelLabel: 'Pharmacists on record',
      photoAlt: '{name} — {role}. Illustrative licensed stock photograph.',
      photoDisclaimer:
        'Demonstration photos are illustrative stock images, not pictures of the named pharmacists. Replace with consented photographs before going live.',
    },

    stock: {
      eyebrowNum: '03',
      eyebrow: 'Weekly stock',
      title: 'This week’s stock, dated and easy to check.',
      lede: 'We refresh the list every Monday. It is a guide, not a reservation — call before you travel.',
      lastUpdated: 'Last updated',
      nextRefresh: 'Next refresh',
      tableCaption: 'Weekly stock list — {total} items. Last updated {updated}. Next refresh {next}.',
      summaryLabel: 'Stock summary',
      countIn: '{n} in stock',
      countLow: '{n} low stock',
      countOut: '{n} out of stock',
      indicativeHtml:
        'Stock is <strong>indicative — please call to confirm</strong> on {phoneLink} before travelling.',
      colItem: 'Medicine / item',
      colCategory: 'Category',
      colStatus: 'Status',
      status: { in: 'In stock', low: 'Low stock', out: 'Out of stock' },
      filtersLabel: 'Filter by stock status',
      filterAll: 'All',
      searchLabel: 'Search this week’s stock',
      searchPlaceholder: 'Search medicine, form or category',
      countTemplate: 'Showing {shown} of {total} items',
      emptyTitle: 'No items match your search',
      emptyBody: 'Try a different spelling, or clear the filters to see all {total} items.',
      clearFilters: 'Clear filters',
      footnote:
        'Names and pack sizes are shown as on the pack. This list is not a prescription or a guarantee of availability.',
      noScript: 'Search and filters are off because JavaScript is unavailable. The full list is shown below.',
      categories: {
        pain: 'Pain & fever',
        gastro: 'Gastro',
        antibiotics: 'Antibiotics',
        diabetes: 'Diabetes',
        cardiac: 'Cardiac',
        respiratory: 'Respiratory',
        hormonal: 'Hormonal',
        nutraceuticals: 'Nutraceuticals',
        devices: 'Medical devices',
      },
    },

    price: {
      eyebrowNum: '04',
      eyebrow: 'Hospital price list',
      title: 'Hospital price list, in the format the order prescribes.',
      lede: 'Because this pharmacy sits inside a hospital, the order asks for five columns for every medicine — including what we pay and what you pay.',
      ptrPill: 'PTR',
      ptrTitle: 'Price to Retail (Hospital)',
      ptrDef:
        'The rate at which the hospital pharmacy purchases medicines from the manufacturer/marketer.',
      ptcPill: 'PTC',
      ptcTitle: 'Price to Consumer',
      ptcDef: 'The price fixed by the hospital pharmacy for sale to the patient.',
      defNote: 'Definitions as given in the order, <a href="{orderHref}#direction-3">Direction 3</a>.',
      effective: 'Effective date',
      perPack: 'Prices are per pack, in Indian Rupees (INR), to two decimal places.',
      tableCaption:
        'Hospital price list — {total} medicines. Effective {date}. Fictional sample data, not an offer.',
      cols: {
        manufacturer: 'Manufacturer name',
        brand: 'Brand name',
        generic: 'Generic drug name',
        ptr: 'PTR: Price to Retail (Hospital)',
        ptc: 'PTC: Price to Consumer',
      },
      searchLabel: 'Search the price list',
      searchPlaceholder: 'Search medicine, brand or manufacturer',
      countTemplate: 'Showing {shown} of {total} medicines',
      emptyTitle: 'No medicine matches your search',
      emptyBody: 'Check the spelling, or clear the search to see all {total} medicines.',
      clearSearch: 'Clear search',
      scrollHint: 'Scroll sideways to see all five columns.',
      footnote: 'If a price looks wrong, call the corrections line before paying.',
    },

    posterSec: {
      eyebrowNum: '05',
      eyebrow: 'Counter poster',
      title: 'Put the record at the counter.',
      body: 'The order asks every pharmacy to display its website URL at the counter and make the record available by QR code. Print the A4 poster or keep the PDF handy — the English and Hindi versions carry the same URL and QR.',
      chips: ['A4 portrait · one page', 'Large URL + tested QR', 'English and Hindi'],
      ctaPoster: 'Open the English poster',
      ctaPdf: 'Download PDF',
      otherLabel: 'Also in Hindi:',
      otherPoster: 'हिंदी पोस्टर',
      otherPdf: 'हिंदी PDF',
      caption: 'Poster preview · A4 portrait · English',
      previewAlt:
        'Counter poster preview (English): “Check our record before you pay”, with the record URL, a QR code, licence numbers, what you can check and the corrections phone number.',
      tip: 'Print at 100% on A4, or hand the PDF to any print shop.',
      demoNote: 'Demo poster — replace placeholder contacts before printing for real use.',
    },

    corrections: {
      eyebrowNum: '06',
      eyebrow: 'Corrections & confirmation',
      title: 'Spot something wrong? Call us.',
      body: 'Call to confirm stock before travelling, or to report a wrong licence number, pharmacist detail, stock status or price. We check every report against the record.',
      phoneLabel: 'Corrections & stock confirmation',
      hoursLabel: 'Hours',
      reportTitle: 'You can report',
      reportItems: ['A wrong licence number', 'A pharmacist detail', 'A stock status', 'A price'],
      emailLabel: 'Or email',
      emailNote: 'For corrections and records queries.',
      phoneAria: 'Call the corrections and stock confirmation line at {phone}',
    },

    orderBand: {
      eyebrow: 'The rule behind this page',
      title: 'Read the UP FDA order dated 1 October 2026.',
      body: 'We keep a convenience transcript of the order, with a map of where each direction lives on this record. The signed original prevails.',
      cta: 'Open the order transcript',
      pill: 'Reference transcript',
    },

    footer: {
      tagline:
        'A public record for one pharmacy in Gomti Nagar, Lucknow — open to everyone, no login needed.',
      colRecord: 'On this record',
      colCounter: 'Counter & order',
      colContact: 'Contact & corrections',
      phoneLabel: 'Corrections & stock confirmation',
      emailLabel: 'Records email',
      hoursLabel: 'Hours',
      langLabel: 'Language',
      privacy: 'No login · No cookies · No analytics · No patient data collected.',
      placeholder: 'Demo contacts are placeholders: {phone} and {email}.',
      updatedTemplate: 'Stock updated {stockDate} · Price list effective {priceDate}',
      top: 'Back to top',
      posterEn: 'Counter poster (English)',
      posterHi: 'काउंटर पोस्टर (हिंदी)',
      pdfLabel: 'Poster PDF (English)',
      pdfHiLabel: 'पोस्टर PDF (हिंदी)',
      orderLink: 'Order transcript',
      correctionsLink: 'Corrections',
    },

    posterPage: {
      crumb: 'Counter poster',
      toolbarNote: 'A4 portrait · 210 × 297 mm · prints on one page at 100%',
      print: 'Print poster',
      downloadPdf: 'Download PDF',
      otherPoster: 'हिंदी पोस्टर',
      otherPdfLabel: 'हिंदी PDF',
      tipsTitle: 'Before you print',
      tips: [
        'Choose A4 portrait and 100% scale — do not use “Fit to page”.',
        'Turn on “Background graphics” so the accent panels print.',
        'Scan the QR code with a phone camera to check it opens the live record.',
      ],
      demoNote:
        'Demonstration poster: replace the placeholder contacts with the pharmacy’s own before printing for real use.',
      back: 'Back to the record',
      sheetAria: 'A4 counter poster',
    },

    posterDoc: {
      kicker: 'Licence · Pharmacists · Weekly stock · Hospital prices',
      headlineHtml: 'Check our <span class="hl-p">record</span><br>before you pay.',
      intro:
        'Scan the QR code or type the address to see our licence, the pharmacists on record, this week’s stock and the full hospital price list — including PTR and PTC for every medicine.',
      urlLabel: 'Scan or type this address',
      urlNote: 'No login. No app. Open to everyone.',
      chips: ['Updated weekly', 'Dated price list'],
      qrCaption: 'Scan with your phone camera',
      qrAlt: 'QR code that opens the Awadh Hospital Pharmacy public record',
      checkTitle: 'What you can check',
      checks: [
        'Licence holder, licensed premises and Forms 20, 21 and 20F',
        'Pharmacists on record, with registration numbers and photographs',
        'This week’s stock list — refreshed every Monday',
        'Hospital price list — Manufacturer, Brand, Generic, PTR and PTC',
      ],
      correctionsTitle: 'Corrections & stock confirmation',
      correctionsText:
        'Call to confirm stock before travelling, or to report a wrong licence number, pharmacist detail, stock status or price.',
      hoursLabel: 'Hours',
      premisesTitle: 'Licensed premises',
      licencesTitle: 'Licence numbers',
      indicativeHtml:
        'Stock is <strong>indicative — please call to confirm</strong> on {phone} before travelling.',
      legal:
        'Demonstration record. Awadh Hospital Pharmacy is a fictional pharmacy; all details are sample data. Published in the public interest under the UP FDA order dated 01 October 2026. Not affiliated with the Government of Uttar Pradesh.',
      orderTag: 'UP FDA order · 01 Oct 2026',
      recordDate: 'Record dated {date}',
    },

    orderPage: {
      eyebrow: 'Reference · UP FDA order',
      h1: 'The UP FDA order, 1 October 2026.',
      lede: 'The direction that asks every pharmacy in Uttar Pradesh to publish its licence, pharmacists, weekly stock and hospital price list on a public website.',
      noticeTitle: 'A convenience transcript',
      noticeBody:
        'This page reproduces the wording supplied for this project, with formatting adapted. It is not a facsimile of the signed order. Always verify against the signed original — the signed original prevails. Awadh Hospital Pharmacy is a fictional demonstration pharmacy and is not affiliated with the Government of Uttar Pradesh.',
      printBtn: 'Print the transcript',
      printHeader: 'Reference transcript · convenience copy · verify against the signed original',
      printFooter:
        'Convenience transcript — not a facsimile. The signed original prevails. Awadh Hospital Pharmacy · demonstration record.',
      tocLabel: 'On this page',
      toc: [
        { href: '#dpco-25', label: 'DPCO, paragraph 25' },
        { href: '#order', label: 'The order' },
        { href: '#direction-1', label: 'Direction 1' },
        { href: '#direction-2', label: 'Direction 2' },
        { href: '#direction-3', label: 'Direction 3' },
        { href: '#direction-4', label: 'Direction 4' },
        { href: '#copy-forwarded', label: 'Copy forwarded' },
      ],
      transcriptLabel: 'Order transcript (English, as supplied)',
      transcriptLangNote: 'Reproduced in English as supplied.',
      formatTableRegion: 'Price list format prescribed in Direction 3',
      mappingTitle: 'Where each direction lives on this record',
      mappingLede: 'Each direction of the order maps to a dated section of the public record.',
      mapping: [
        {
          dir: 'Direction 1',
          order: 'Public website with licence details, pharmacist details and weekly stock details.',
          links: [
            { label: 'Licence details', page: 'record', hash: 'licence' },
            { label: 'Pharmacists', page: 'record', hash: 'pharmacists' },
            { label: 'Weekly stock', page: 'record', hash: 'stock' },
          ],
        },
        {
          dir: 'Direction 2',
          order: 'The information must be updated regularly.',
          links: [
            { label: 'Stock last updated and next refresh', page: 'record', hash: 'stock' },
            { label: 'Price list effective date', page: 'record', hash: 'price-list' },
          ],
        },
        {
          dir: 'Direction 3',
          order: 'Hospital price list in five prescribed columns, with PTR and PTC.',
          links: [{ label: 'Hospital price list', page: 'record', hash: 'price-list' }],
        },
        {
          dir: 'Direction 4',
          order: 'Display the website URL at the counter; make the record available by app, QR code, etc.',
          links: [{ label: 'Counter poster and QR code', page: 'record', hash: 'poster' }],
        },
      ],
      summaryTitle: 'Summary (unofficial)',
      summaryNote:
        'This is an informal Hindi summary, not an official Hindi translation of the order. The official wording above is reproduced verbatim in English; the signed original prevails.',
      summaryItems: [
        'Every retail pharmacy must set up a public website and publish licence details (pharmacy name, licence number, licence holder name and licensed premises address), details of the appointed pharmacist (name, registration number and photograph) and weekly stock details.',
        'This information must be updated regularly.',
        'Pharmacies operating within hospital premises, or for hospital in-patients, must display a price list on the website with five columns: Manufacturer name, Brand name, Generic drug name, PTR: Price to Retail (Hospital) and PTC: Price to Consumer.',
        'All pharmacies must prominently display the website URL at their counter and make it available to customers through an app, QR code, etc.',
        'This is not a price control order; it rests on pharmacies voluntarily publishing the necessary information in the public interest.',
      ],
      backToRecord: 'Back to the public record',
      orderLangNote:
        'The order text below is reproduced in English exactly as supplied; only the page labels are translated.',
    },

    notFound: {
      code: '404',
      title: 'This page isn’t on the record.',
      body: 'The address may have changed, or the page may never have existed. The public record is still open — no login needed.',
      recordEn: 'Open the public record (English)',
      recordHi: 'हिंदी में रिकॉर्ड खोलें',
    },
  },

  hi: {
    meta: {
      record: {
        title: 'Awadh Hospital Pharmacy — सार्वजनिक रिकॉर्ड, लखनऊ',
        description:
          'Awadh Hospital Pharmacy, गोमती नगर, लखनऊ का सार्वजनिक, लॉगिन-मुक्त रिकॉर्ड: लाइसेंस विवरण, फार्मासिस्ट, साप्ताहिक स्टॉक और अस्पताल मूल्य सूची — 1 अक्टूबर 2026 के यूपी एफडीए आदेश के तहत। प्रदर्शन रिकॉर्ड, नमूना डेटा।',
      },
      poster: {
        title: 'काउंटर पोस्टर — Awadh Hospital Pharmacy सार्वजनिक रिकॉर्ड',
        description:
          'Awadh Hospital Pharmacy के सार्वजनिक रिकॉर्ड का प्रिंट-तैयार A4 काउंटर पोस्टर — रिकॉर्ड का URL, QR कोड, लाइसेंस नंबर और सुधार फोन नंबर के साथ।',
      },
      order: {
        title: 'यूपी एफडीए आदेश, 1 अक्टूबर 2026 — संदर्भ प्रतिलेख',
        description:
          'खाद्य सुरक्षा एवं औषधि प्रशासन, उत्तर प्रदेश के 1 अक्टूबर 2026 के आदेश का संदर्भ प्रतिलेख, और हर निर्देश सार्वजनिक रिकॉर्ड में कहाँ पूरा होता है — इसका विवरण।',
      },
      notFound: {
        title: 'पृष्ठ नहीं मिला — Awadh Hospital Pharmacy सार्वजनिक रिकॉर्ड',
        description: 'आपने जो पृष्ठ माँगा है वह Awadh Hospital Pharmacy के सार्वजनिक रिकॉर्ड में नहीं है।',
      },
    },

    brand: {
      sub: 'सार्वजनिक रिकॉर्ड · गोमती नगर, लखनऊ',
      aria: 'Awadh Hospital Pharmacy — सार्वजनिक रिकॉर्ड का मुखपृष्ठ',
    },

    pharmacyHours: 'सोमवार–शनिवार · सुबह 9:00 – शाम 6:00',

    nav: {
      primary: 'मुख्य मेन्यू',
      licence: 'लाइसेंस',
      pharmacists: 'फार्मासिस्ट',
      stock: 'स्टॉक',
      priceList: 'मूल्य सूची',
      poster: 'पोस्टर',
      order: 'आदेश',
      cta: 'मूल्य सूची',
      menuOpen: 'मेन्यू खोलें',
      menuClose: 'मेन्यू बंद करें',
      menuTitle: 'साइट मेन्यू',
    },

    common: {
      skip: 'मुख्य सामग्री पर जाएँ',
      language: 'भाषा',
      langEn: 'EN',
      langHi: 'हिं',
      langEnName: 'English',
      langHiName: 'हिंदी',
      langEnAria: 'इस पृष्ठ को अंग्रेज़ी में पढ़ें',
      langHiAria: 'इस पृष्ठ को हिंदी में पढ़ें',
      demoPill: 'प्रदर्शन रिकॉर्ड',
      sampleData: 'नमूना डेटा',
      backToTop: 'ऊपर जाएँ',
      clear: 'हटाएँ',
    },

    demo: {
      footer:
        'प्रदर्शन रिकॉर्ड। Awadh Hospital Pharmacy एक काल्पनिक फार्मेसी है; इस साइट पर दिया हर लाइसेंस, फार्मासिस्ट, स्टॉक स्तर और कीमत नमूना डेटा है। उत्तर प्रदेश सरकार से किसी प्रकार का संबंध नहीं है।',
      stockNote: 'नमूना स्टॉक डेटा — केवल प्रदर्शन के लिए, यह वास्तविक इन्वेंटरी नहीं है।',
      priceNote: 'काल्पनिक नमूना डेटा — यह कोई प्रस्ताव नहीं है।',
      photoNote: 'उदाहरण हेतु स्टॉक तस्वीर',
      placeholderNote:
        'प्रदर्शन के लिए अस्थायी संपर्क — लाइव करने से पहले फार्मेसी के अपने नंबर से बदलें।',
    },

    hero: {
      eyebrowA: 'फार्मेसी का सार्वजनिक रिकॉर्ड',
      eyebrowB: 'लॉगिन की आवश्यकता नहीं',
      titleHtml: 'इस फार्मेसी का रिकॉर्ड,<br><span class="hl hl--peach">सबके</span> लिए खुला।',
      subHtml:
        'लाइसेंस, फार्मासिस्ट, साप्ताहिक स्टॉक और अस्पताल की कीमतें — <a href="{orderHref}">1 अक्टूबर 2026 के यूपी एफडीए आदेश</a> के तहत सबके सामने प्रकाशित।',
      ctaPrimary: 'अस्पताल मूल्य सूची देखें',
      ctaGhost: 'साप्ताहिक स्टॉक देखें',
      ctaText: 'आदेश पढ़ें',
      fine: 'न लॉगिन · न ऐप · रोगी की कोई जानकारी नहीं मांगी जाती',
    },

    licence: {
      title: 'लाइसेंस विवरण',
      tag: 'लाइसेंस के अनुसार',
      nameLabel: 'फार्मेसी का नाम',
      nameNote: 'लाइसेंस पर अंकित',
      holderLabel: 'लाइसेंस धारक का नाम',
      numbersLabel: 'लाइसेंस नंबर',
      addressLabel: 'लाइसेंस प्राप्त परिसर',
    },

    strip: {
      ariaLabel: 'यह सार्वजनिक रिकॉर्ड क्या-क्या दिखाता है',
      items: [
        { title: 'लाइसेंस', sub: 'फॉर्म 20 · 21 · 20F' },
        { title: 'फार्मासिस्ट', sub: 'रिकॉर्ड में {pharmacists}' },
        { title: 'साप्ताहिक स्टॉक', sub: '{stock} आइटम · हर सोमवार' },
        { title: 'मूल्य सूची', sub: '{prices} दवाइयाँ · PTR और PTC' },
        { title: 'काउंटर पोस्टर', sub: 'A4 · QR · अंग्रेज़ी + हिंदी' },
        { title: 'सुधार', sub: 'कॉल करें {phone}' },
      ],
    },

    pharmacists: {
      eyebrowNum: '02',
      eyebrow: 'फार्मासिस्ट',
      title: 'रिकॉर्ड में शामिल हर फार्मासिस्ट।',
      lede: 'आदेश के अनुसार फार्मेसी में नियुक्त हर फार्मासिस्ट का नाम, पंजीकरण संख्या और तस्वीर प्रकाशित करना ज़रूरी है।',
      body: 'Awadh Hospital Pharmacy में नियुक्त दोनों फार्मासिस्ट यहाँ सूचीबद्ध हैं। लिखित सहमति दर्ज होने के बाद ही तस्वीर लगाई जाती है, और किसी के जुड़ने या जाने पर यह सूची अपडेट की जाती है।',
      consentNote: 'सहमति की तिथि हर कार्ड पर दर्ज है।',
      orderLink: 'आदेश, निर्देश 1 देखें',
      regLabel: 'राज्य फार्मेसी परिषद पंजीकरण संख्या',
      consentTemplate: 'सहमति दर्ज: {date}',
      roles: {
        inCharge: 'प्रभारी फार्मासिस्ट',
        hospital: 'अस्पताल फार्मासिस्ट',
      },
      panelLabel: 'रिकॉर्ड में शामिल फार्मासिस्ट',
      photoAlt: '{name} — {role}। उदाहरण हेतु स्टॉक तस्वीर।',
      photoDisclaimer:
        'प्रदर्शन की तस्वीरें केवल उदाहरण हेतु स्टॉक चित्र हैं, नामित फार्मासिस्ट की तस्वीरें नहीं। लाइव करने से पहले सहमति-प्राप्त तस्वीरें लगाएँ।',
    },

    stock: {
      eyebrowNum: '03',
      eyebrow: 'साप्ताहिक स्टॉक',
      title: 'इस सप्ताह का स्टॉक — तारीख के साथ, आसानी से देखें।',
      lede: 'हम हर सोमवार सूची अपडेट करते हैं। यह केवल मार्गदर्शन है, कोई आरक्षण नहीं — यात्रा से पहले फोन करें।',
      lastUpdated: 'अंतिम अपडेट',
      nextRefresh: 'अगला अपडेट',
      tableCaption: 'साप्ताहिक स्टॉक सूची — {total} आइटम। अंतिम अपडेट {updated}। अगला अपडेट {next}।',
      summaryLabel: 'स्टॉक का सारांश',
      countIn: '{n} स्टॉक में उपलब्ध',
      countLow: '{n} सीमित स्टॉक',
      countOut: '{n} स्टॉक में नहीं',
      indicativeHtml:
        '<strong>यह जानकारी सांकेतिक है — पुष्टि के लिए कृपया फोन करें</strong> ({phoneLink})। यात्रा से पहले स्टॉक की पुष्टि कर लें।',
      colItem: 'दवा / आइटम',
      colCategory: 'श्रेणी',
      colStatus: 'स्थिति',
      status: { in: 'स्टॉक में उपलब्ध', low: 'सीमित स्टॉक', out: 'स्टॉक में नहीं' },
      filtersLabel: 'स्टॉक स्थिति के अनुसार छाँटें',
      filterAll: 'सभी',
      searchLabel: 'इस सप्ताह का स्टॉक खोजें',
      searchPlaceholder: 'दवा, रूप या श्रेणी खोजें',
      countTemplate: '{total} में से {shown} आइटम दिख रहे हैं',
      emptyTitle: 'आपकी खोज से कोई आइटम मेल नहीं खाता',
      emptyBody: 'दूसरी वर्तनी आज़माएँ, या सभी {total} आइटम देखने के लिए फ़िल्टर हटाएँ।',
      clearFilters: 'फ़िल्टर हटाएँ',
      footnote:
        'नाम और पैक का आकार पैक पर छपे अनुसार दिखाए गए हैं। यह सूची न पर्ची है, न उपलब्धता की गारंटी।',
      noScript: 'JavaScript उपलब्ध न होने के कारण खोज और फ़िल्टर बंद हैं। पूरी सूची नीचे दिखाई गई है।',
      categories: {
        pain: 'दर्द और बुखार',
        gastro: 'पेट व पाचन',
        antibiotics: 'एंटीबायोटिक',
        diabetes: 'डायबिटीज़',
        cardiac: 'हृदय',
        respiratory: 'श्वसन',
        hormonal: 'हार्मोनल',
        nutraceuticals: 'न्यूट्रास्यूटिकल्स',
        devices: 'चिकित्सा उपकरण',
      },
    },

    price: {
      eyebrowNum: '04',
      eyebrow: 'अस्पताल मूल्य सूची',
      title: 'अस्पताल मूल्य सूची, आदेश में बताए प्रारूप में।',
      lede: 'चूँकि यह फार्मेसी एक अस्पताल परिसर में है, आदेश में हर दवा के लिए पाँच कॉलम माँगे गए हैं — जिसमें हमारी खरीद और आपकी कीमत, दोनों शामिल हैं।',
      ptrPill: 'PTR',
      ptrTitle: 'खुदरा विक्रेता मूल्य (अस्पताल)',
      ptrDef: 'वह दर जिस पर अस्पताल फार्मेसी निर्माता/विपणक से दवाइयाँ खरीदती है।',
      ptcPill: 'PTC',
      ptcTitle: 'उपभोक्ता मूल्य',
      ptcDef: 'वह मूल्य जो अस्पताल फार्मेसी रोगी को बिक्री के लिए तय करती है।',
      defNote: 'परिभाषाएँ आदेश के <a href="{orderHref}#direction-3">निर्देश 3</a> में दी गई हैं।',
      effective: 'प्रभावी तिथि',
      perPack: 'कीमतें प्रति पैक हैं, भारतीय रुपये (INR) में, दो दशमलव स्थानों तक।',
      tableCaption:
        'अस्पताल मूल्य सूची — {total} दवाइयाँ। प्रभावी तिथि {date}। काल्पनिक नमूना डेटा, यह कोई प्रस्ताव नहीं है।',
      cols: {
        manufacturer: 'निर्माता का नाम',
        brand: 'ब्रांड का नाम',
        generic: 'जेनेरिक दवा का नाम',
        ptr: 'PTR: खुदरा विक्रेता मूल्य (अस्पताल)',
        ptc: 'PTC: उपभोक्ता मूल्य',
      },
      searchLabel: 'मूल्य सूची खोजें',
      searchPlaceholder: 'दवा, ब्रांड या निर्माता खोजें',
      countTemplate: '{total} में से {shown} दवाइयाँ दिख रही हैं',
      emptyTitle: 'आपकी खोज से कोई दवा मेल नहीं खाती',
      emptyBody: 'वर्तनी जाँचें, या सभी {total} दवाइयाँ देखने के लिए खोज हटाएँ।',
      clearSearch: 'खोज हटाएँ',
      scrollHint: 'सभी पाँच कॉलम देखने के लिए दाईं ओर स्क्रॉल करें।',
      footnote: 'कोई कीमत गलत लगे, तो भुगतान से पहले सुधार नंबर पर कॉल करें।',
    },

    posterSec: {
      eyebrowNum: '05',
      eyebrow: 'काउंटर पोस्टर',
      title: 'रिकॉर्ड को काउंटर पर लगाइए।',
      body: 'आदेश के अनुसार हर फार्मेसी को काउंटर पर अपनी वेबसाइट का URL प्रमुखता से लगाना होगा और रिकॉर्ड को QR कोड से उपलब्ध कराना होगा। A4 पोस्टर प्रिंट करें या PDF पास रखें — अंग्रेज़ी और हिंदी दोनों संस्करणों में एक ही URL और QR हैं।',
      chips: ['A4 लंबवत · एक पृष्ठ', 'बड़ा URL + जाँचा हुआ QR', 'अंग्रेज़ी और हिंदी'],
      ctaPoster: 'हिंदी पोस्टर खोलें',
      ctaPdf: 'PDF डाउनलोड करें',
      otherLabel: 'अंग्रेज़ी में भी:',
      otherPoster: 'English poster',
      otherPdf: 'English PDF',
      caption: 'पोस्टर पूर्वावलोकन · A4 लंबवत · हिंदी',
      previewAlt:
        'काउंटर पोस्टर का पूर्वावलोकन (हिंदी): “भुगतान से पहले हमारा रिकॉर्ड देखें”, रिकॉर्ड का URL, QR कोड, लाइसेंस नंबर, जाँचने योग्य बातें और सुधार फोन नंबर के साथ।',
      tip: 'A4 पर 100% पर प्रिंट करें, या PDF किसी भी प्रिंट शॉप को दें।',
      demoNote: 'प्रदर्शन पोस्टर — वास्तविक उपयोग के लिए प्रिंट करने से पहले अस्थायी संपर्क बदलें।',
    },

    corrections: {
      eyebrowNum: '06',
      eyebrow: 'सुधार और पुष्टि',
      title: 'कुछ गलत दिखा? हमें कॉल करें।',
      body: 'यात्रा से पहले स्टॉक की पुष्टि के लिए कॉल करें, या गलत लाइसेंस नंबर, फार्मासिस्ट की जानकारी, स्टॉक स्थिति अथवा कीमत बताने के लिए कॉल करें। हर सूचना को हम रिकॉर्ड से मिलाकर जाँचते हैं।',
      phoneLabel: 'सुधार और स्टॉक की पुष्टि',
      hoursLabel: 'समय',
      reportTitle: 'आप ये बता सकते हैं',
      reportItems: ['गलत लाइसेंस नंबर', 'फार्मासिस्ट की गलत जानकारी', 'गलत स्टॉक स्थिति', 'गलत कीमत'],
      emailLabel: 'या ईमेल करें',
      emailNote: 'सुधार और रिकॉर्ड से जुड़े सवालों के लिए।',
      phoneAria: 'सुधार और स्टॉक पुष्टि नंबर {phone} पर कॉल करें',
    },

    orderBand: {
      eyebrow: 'इस पृष्ठ के पीछे का नियम',
      title: '1 अक्टूबर 2026 का यूपी एफडीए आदेश पढ़ें।',
      body: 'हमने आदेश का सुविधा-प्रतिलेख रखा है, साथ में यह भी कि हर निर्देश इस रिकॉर्ड में कहाँ पूरा होता है। हस्ताक्षरित मूल प्रति ही प्रामाणिक है।',
      cta: 'आदेश का प्रतिलेख खोलें',
      pill: 'संदर्भ प्रतिलेख',
    },

    footer: {
      tagline:
        'गोमती नगर, लखनऊ की एक फार्मेसी का सार्वजनिक रिकॉर्ड — सबके लिए खुला, लॉगिन की ज़रूरत नहीं।',
      colRecord: 'इस रिकॉर्ड में',
      colCounter: 'काउंटर और आदेश',
      colContact: 'संपर्क और सुधार',
      phoneLabel: 'सुधार और स्टॉक की पुष्टि',
      emailLabel: 'रिकॉर्ड ईमेल',
      hoursLabel: 'समय',
      langLabel: 'भाषा',
      privacy: 'न लॉगिन · न कुकीज़ · न एनालिटिक्स · रोगी का कोई डेटा नहीं लिया जाता।',
      placeholder: 'प्रदर्शन के संपर्क अस्थायी हैं: {phone} और {email}।',
      updatedTemplate: 'स्टॉक अपडेट: {stockDate} · मूल्य सूची प्रभावी: {priceDate}',
      top: 'ऊपर जाएँ',
      posterEn: 'काउंटर पोस्टर (अंग्रेज़ी)',
      posterHi: 'काउंटर पोस्टर (हिंदी)',
      pdfLabel: 'पोस्टर PDF (अंग्रेज़ी)',
      pdfHiLabel: 'पोस्टर PDF (हिंदी)',
      orderLink: 'आदेश का प्रतिलेख',
      correctionsLink: 'सुधार',
    },

    posterPage: {
      crumb: 'काउंटर पोस्टर',
      toolbarNote: 'A4 लंबवत · 210 × 297 मिमी · 100% पर एक ही पृष्ठ में प्रिंट',
      print: 'पोस्टर प्रिंट करें',
      downloadPdf: 'PDF डाउनलोड करें',
      otherPoster: 'अंग्रेज़ी पोस्टर',
      otherPdfLabel: 'अंग्रेज़ी PDF',
      tipsTitle: 'प्रिंट करने से पहले',
      tips: [
        'A4 लंबवत और 100% स्केल चुनें — “Fit to page” का उपयोग न करें।',
        '“Background graphics” चालू रखें ताकि रंगीन पैनल प्रिंट हों।',
        'फोन के कैमरे से QR कोड स्कैन करके जाँचें कि वह लाइव रिकॉर्ड खोलता है।',
      ],
      demoNote:
        'प्रदर्शन पोस्टर: वास्तविक उपयोग के लिए प्रिंट करने से पहले अस्थायी संपर्कों की जगह फार्मेसी के अपने संपर्क डालें।',
      back: 'रिकॉर्ड पर वापस जाएँ',
      sheetAria: 'A4 काउंटर पोस्टर',
    },

    posterDoc: {
      kicker: 'लाइसेंस · फार्मासिस्ट · साप्ताहिक स्टॉक · अस्पताल की कीमतें',
      headlineHtml: 'भुगतान से पहले<br>हमारा <span class="hl-p">रिकॉर्ड</span> देखें।',
      intro:
        'हमारा लाइसेंस, रिकॉर्ड में शामिल फार्मासिस्ट, इस सप्ताह का स्टॉक और पूरी अस्पताल मूल्य सूची — हर दवा के PTR और PTC सहित — देखने के लिए QR कोड स्कैन करें या नीचे लिखा पता टाइप करें।',
      urlLabel: 'स्कैन करें या यह पता टाइप करें',
      urlNote: 'न लॉगिन। न ऐप। सबके लिए खुला।',
      chips: ['हर सोमवार अपडेट', 'तारीख सहित मूल्य सूची'],
      qrCaption: 'फोन के कैमरे से स्कैन करें',
      qrAlt: 'QR कोड जो Awadh Hospital Pharmacy का सार्वजनिक रिकॉर्ड खोलता है',
      checkTitle: 'आप क्या देख सकते हैं',
      checks: [
        'लाइसेंस धारक, लाइसेंस प्राप्त परिसर और फॉर्म 20, 21 व 20F',
        'रिकॉर्ड में शामिल फार्मासिस्ट — पंजीकरण संख्या और तस्वीर के साथ',
        'इस सप्ताह की स्टॉक सूची — हर सोमवार अपडेट',
        'अस्पताल मूल्य सूची — निर्माता, ब्रांड, जेनेरिक, PTR और PTC',
      ],
      correctionsTitle: 'सुधार और स्टॉक की पुष्टि',
      correctionsText:
        'यात्रा से पहले स्टॉक की पुष्टि के लिए, या गलत लाइसेंस नंबर, फार्मासिस्ट की जानकारी, स्टॉक स्थिति अथवा कीमत बताने के लिए कॉल करें।',
      hoursLabel: 'समय',
      premisesTitle: 'लाइसेंस प्राप्त परिसर',
      licencesTitle: 'लाइसेंस नंबर',
      indicativeHtml:
        '<strong>यह जानकारी सांकेतिक है — पुष्टि के लिए कृपया फोन करें</strong> ({phone})। यात्रा से पहले स्टॉक की पुष्टि कर लें।',
      legal:
        'प्रदर्शन रिकॉर्ड। Awadh Hospital Pharmacy एक काल्पनिक फार्मेसी है; सभी विवरण नमूना डेटा हैं। 1 अक्टूबर 2026 के यूपी एफडीए आदेश के तहत जनहित में प्रकाशित। उत्तर प्रदेश सरकार से किसी प्रकार का संबंध नहीं।',
      orderTag: 'यूपी एफडीए आदेश · 01 अक्टूबर 2026',
      recordDate: 'रिकॉर्ड दिनांक {date}',
    },

    orderPage: {
      eyebrow: 'संदर्भ · यूपी एफडीए आदेश',
      h1: 'यूपी एफडीए आदेश, 1 अक्टूबर 2026।',
      lede: 'वह निर्देश जिसके तहत उत्तर प्रदेश की हर फार्मेसी को अपना लाइसेंस, फार्मासिस्ट, साप्ताहिक स्टॉक और अस्पताल मूल्य सूची एक सार्वजनिक वेबसाइट पर प्रकाशित करनी है।',
      noticeTitle: 'सुविधा के लिए प्रतिलेख',
      noticeBody:
        'इस पृष्ठ पर इस परियोजना के लिए दिए गए आदेश का पाठ, केवल प्रारूप बदलकर, ज्यों का त्यों दिया गया है। यह हस्ताक्षरित आदेश की प्रतिकृति नहीं है। कृपया हस्ताक्षरित मूल प्रति से मिलान अवश्य करें — मूल प्रति ही प्रामाणिक है। Awadh Hospital Pharmacy एक काल्पनिक प्रदर्शन फार्मेसी है और उत्तर प्रदेश सरकार से इसका किसी प्रकार का संबंध नहीं है।',
      printBtn: 'प्रतिलेख प्रिंट करें',
      printHeader: 'संदर्भ प्रतिलेख · सुविधा प्रति · हस्ताक्षरित मूल प्रति से मिलान करें',
      printFooter:
        'सुविधा के लिए प्रतिलेख — यह प्रतिकृति नहीं है। हस्ताक्षरित मूल प्रति ही प्रामाणिक है। Awadh Hospital Pharmacy · प्रदर्शन रिकॉर्ड।',
      tocLabel: 'इस पृष्ठ पर',
      toc: [
        { href: '#dpco-25', label: 'DPCO, अनुच्छेद 25' },
        { href: '#order', label: 'आदेश' },
        { href: '#direction-1', label: 'निर्देश 1' },
        { href: '#direction-2', label: 'निर्देश 2' },
        { href: '#direction-3', label: 'निर्देश 3' },
        { href: '#direction-4', label: 'निर्देश 4' },
        { href: '#copy-forwarded', label: 'प्रेषित प्रतियाँ' },
      ],
      transcriptLabel: 'आदेश का प्रतिलेख (अंग्रेज़ी, जैसा दिया गया)',
      transcriptLangNote: 'मूल अंग्रेज़ी पाठ ज्यों का त्यों।',
      formatTableRegion: 'निर्देश 3 में निर्धारित मूल्य सूची प्रारूप',
      mappingTitle: 'हर निर्देश इस रिकॉर्ड में कहाँ पूरा होता है',
      mappingLede: 'आदेश का हर निर्देश सार्वजनिक रिकॉर्ड के तारीख-सहित अनुभाग से जुड़ा है।',
      mapping: [
        {
          dir: 'निर्देश 1',
          order: 'लाइसेंस विवरण, फार्मासिस्ट का विवरण और साप्ताहिक स्टॉक विवरण के साथ सार्वजनिक वेबसाइट।',
          links: [
            { label: 'लाइसेंस विवरण', page: 'record', hash: 'licence' },
            { label: 'फार्मासिस्ट', page: 'record', hash: 'pharmacists' },
            { label: 'साप्ताहिक स्टॉक', page: 'record', hash: 'stock' },
          ],
        },
        {
          dir: 'निर्देश 2',
          order: 'जानकारी नियमित रूप से अपडेट होनी चाहिए।',
          links: [
            { label: 'स्टॉक: अंतिम अपडेट और अगला अपडेट', page: 'record', hash: 'stock' },
            { label: 'मूल्य सूची की प्रभावी तिथि', page: 'record', hash: 'price-list' },
          ],
        },
        {
          dir: 'निर्देश 3',
          order: 'पाँच निर्धारित कॉलमों में अस्पताल मूल्य सूची, PTR और PTC सहित।',
          links: [{ label: 'अस्पताल मूल्य सूची', page: 'record', hash: 'price-list' }],
        },
        {
          dir: 'निर्देश 4',
          order: 'काउंटर पर वेबसाइट का URL प्रमुखता से लगाएँ; रिकॉर्ड ऐप, QR कोड आदि से उपलब्ध कराएँ।',
          links: [{ label: 'काउंटर पोस्टर और QR कोड', page: 'record', hash: 'poster' }],
        },
      ],
      summaryTitle: 'सारांश (अनौपचारिक)',
      summaryNote:
        'यह एक अनौपचारिक हिंदी सारांश है, आदेश का आधिकारिक हिंदी अनुवाद नहीं। ऊपर दिया गया आधिकारिक पाठ अंग्रेज़ी में ज्यों का त्यों है; हस्ताक्षरित मूल प्रति ही प्रामाणिक है।',
      summaryItems: [
        'हर खुदरा फार्मेसी को सार्वजनिक वेबसाइट बनानी होगी और उस पर लाइसेंस विवरण (फार्मेसी का नाम, लाइसेंस नंबर, लाइसेंस धारक का नाम और लाइसेंस प्राप्त परिसर का पता), नियुक्त फार्मासिस्ट का विवरण (नाम, पंजीकरण संख्या और तस्वीर) तथा साप्ताहिक स्टॉक विवरण प्रकाशित करना होगा।',
        'यह जानकारी नियमित रूप से अपडेट करनी होगी।',
        'अस्पताल परिसर में चलने वाली, या अस्पताल के भर्ती रोगियों के लिए चलने वाली फार्मेसियों को निर्माता का नाम, ब्रांड का नाम, जेनेरिक दवा का नाम, PTR: खुदरा विक्रेता मूल्य (अस्पताल) और PTC: उपभोक्ता मूल्य — इन पाँच कॉलमों वाली मूल्य सूची वेबसाइट पर दिखानी होगी।',
        'सभी फार्मेसियों को काउंटर पर वेबसाइट का URL प्रमुखता से लगाना होगा और उसे ऐप, QR कोड आदि के माध्यम से ग्राहकों के लिए उपलब्ध कराना होगा।',
        'यह मूल्य नियंत्रण आदेश नहीं है; यह जनहित में फार्मेसियों द्वारा आवश्यक जानकारी स्वयं सार्वजनिक करने पर आधारित है।',
      ],
      backToRecord: 'सार्वजनिक रिकॉर्ड पर वापस जाएँ',
      orderLangNote:
        'नीचे आदेश का पाठ मूल अंग्रेज़ी में ज्यों का त्यों दिया गया है; केवल पृष्ठ के लेबल हिंदी में अनूदित हैं।',
    },

    notFound: {
      code: '404',
      title: 'यह पृष्ठ रिकॉर्ड में नहीं है।',
      body: 'पता बदल गया हो सकता है, या यह पृष्ठ कभी रहा ही न हो। सार्वजनिक रिकॉर्ड अब भी खुला है — लॉगिन की ज़रूरत नहीं।',
      recordEn: 'अंग्रेज़ी में रिकॉर्ड खोलें',
      recordHi: 'हिंदी में रिकॉर्ड खोलें',
    },
  },
};

/** Recursively verify that the Hindi dictionary has exactly the same shape as English. */
export function assertI18nShape() {
  const problems = [];
  const walk = (a, b, path) => {
    if (Array.isArray(a)) {
      if (!Array.isArray(b)) return problems.push(`${path}: expected array`);
      if (a.length !== b.length) problems.push(`${path}: array length ${a.length} vs ${b.length}`);
      a.forEach((v, i) => walk(v, b[i], `${path}[${i}]`));
      return;
    }
    if (a && typeof a === 'object') {
      if (!b || typeof b !== 'object') return problems.push(`${path}: expected object`);
      const ka = Object.keys(a).sort();
      const kb = Object.keys(b).sort();
      for (const k of ka) if (!(k in b)) problems.push(`${path}.${k}: missing in hi`);
      for (const k of kb) if (!(k in a)) problems.push(`${path}.${k}: missing in en`);
      for (const k of ka) if (k in b) walk(a[k], b[k], `${path}.${k}`);
      return;
    }
    if (typeof b !== 'string') problems.push(`${path}: expected string in hi`);
  };
  walk(I18N.en, I18N.hi, 'i18n');
  return problems;
}
