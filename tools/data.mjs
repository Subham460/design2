/* Single source of truth for the pharmacy record.
 * Everything about Awadh Hospital Pharmacy is fictional demo content.
 * Dates live here only (ISO strings); human labels are derived in lib.mjs.
 */

export const SITE = {
  origin: 'https://subham460.github.io',
  basePath: '/design2',
  canonicalRecordUrl: 'https://subham460.github.io/design2/pharmacy/',
  repo: 'Subham460/design2',
  pagesRepo: 'https://github.com/Subham460/design2',
  specRepo: 'https://github.com/Subham460/up-pharmacy-requirements',
};

export const PHARMACY = {
  name: 'Awadh Hospital Pharmacy',
  holder: 'Smt. Meera Srivastava',
  addressFull:
    'Shop No. G-04, Ground Floor, Awadh Multispeciality Hospital, Sector 14, Gomti Nagar, Lucknow, Uttar Pradesh 226010',
  cityShort: 'Gomti Nagar, Lucknow 226010',
  licences: [
    { form: 'Form 20', number: 'LKO/20/2026/01847' },
    { form: 'Form 21', number: 'LKO/21/2026/01848' },
    { form: 'Form 20F', number: 'LKO/20F/2026/01849' },
  ],
  phoneDisplay: '+91 90000 00000',
  phoneE164: '+919000000000',
  phoneHref: 'tel:+919000000000',
  whatsapp: 'https://wa.me/919000000000',
  email: 'records@awadhpharmacy.in',
  orderDateISO: '2026-10-01',
  orderLetterNo: 'F.S.D.A./A.K./2026-27/838',
};

export const META = {
  /* Demo dates are fixed illustrative dates. Change only when data really changes. */
  stockUpdatedISO: '2026-12-28',
  stockNextISO: '2027-01-04',
  priceEffectiveISO: '2026-12-28',
  stockRefreshWeekday: 1, // Monday
};

export const PHARMACISTS = [
  {
    id: 'ananya',
    name: 'Dr. Ananya Tripathi',
    roleKey: 'inCharge',
    regNo: 'UP/SPC/2014/04821',
    photo: 'assets/img/pharmacist-ananya.webp',
    photoWidth: 640,
    photoHeight: 800,
    consentISO: '2026-08-14',
  },
  {
    id: 'rohan',
    name: 'Rohan Srivastava',
    roleKey: 'hospital',
    regNo: 'UP/SPC/2018/11276',
    photo: 'assets/img/pharmacist-rohan.webp',
    photoWidth: 640,
    photoHeight: 800,
    consentISO: '2026-09-02',
  },
];

/* 28 items: 20 in stock, 6 low stock, 2 out of stock. */
export const STOCK = [
  { name: 'Paracetamol 650 mg', form: { en: 'Tablet · strip of 15', hi: 'टैबलेट · 15 की पट्टी' }, category: 'pain', status: 'in' },
  { name: 'Aceclofenac 100 mg + Paracetamol 325 mg', form: { en: 'Tablet · strip of 10', hi: 'टैबलेट · 10 की पट्टी' }, category: 'pain', status: 'in' },
  { name: 'Pantoprazole 40 mg', form: { en: 'Tablet · strip of 15', hi: 'टैबलेट · 15 की पट्टी' }, category: 'gastro', status: 'in' },
  { name: 'Ondansetron 4 mg', form: { en: 'Tablet · strip of 10', hi: 'टैबलेट · 10 की पट्टी' }, category: 'gastro', status: 'low' },
  { name: 'Amoxicillin 500 mg', form: { en: 'Capsule · strip of 10', hi: 'कैप्सूल · 10 की पट्टी' }, category: 'antibiotics', status: 'in' },
  { name: 'Azithromycin 500 mg', form: { en: 'Tablet · strip of 5', hi: 'टैबलेट · 5 की पट्टी' }, category: 'antibiotics', status: 'low' },
  { name: 'Ceftriaxone 1 g', form: { en: 'Injection · vial with diluent', hi: 'इंजेक्शन · डाइल्यूएंट के साथ वायल' }, category: 'antibiotics', status: 'in' },
  { name: 'Metronidazole 400 mg', form: { en: 'Tablet · strip of 15', hi: 'टैबलेट · 15 की पट्टी' }, category: 'antibiotics', status: 'in' },
  { name: 'Metformin 500 mg', form: { en: 'Tablet · strip of 20', hi: 'टैबलेट · 20 की पट्टी' }, category: 'diabetes', status: 'in' },
  { name: 'Glimepiride 2 mg', form: { en: 'Tablet · strip of 10', hi: 'टैबलेट · 10 की पट्टी' }, category: 'diabetes', status: 'in' },
  { name: 'Insulin glargine 100 IU/mL', form: { en: 'Pre-filled pen · 3 mL', hi: 'प्री-फिल्ड पेन · 3 mL' }, category: 'diabetes', status: 'low' },
  { name: 'Atorvastatin 10 mg', form: { en: 'Tablet · strip of 15', hi: 'टैबलेट · 15 की पट्टी' }, category: 'cardiac', status: 'in' },
  { name: 'Telmisartan 40 mg', form: { en: 'Tablet · strip of 15', hi: 'टैबलेट · 15 की पट्टी' }, category: 'cardiac', status: 'in' },
  { name: 'Amlodipine 5 mg', form: { en: 'Tablet · strip of 15', hi: 'टैबलेट · 15 की पट्टी' }, category: 'cardiac', status: 'in' },
  { name: 'Aspirin 75 mg', form: { en: 'Tablet · strip of 14', hi: 'टैबलेट · 14 की पट्टी' }, category: 'cardiac', status: 'low' },
  { name: 'Salbutamol 100 mcg', form: { en: 'Inhaler · 200 metered doses', hi: 'इनहेलर · 200 मीटर खुराक' }, category: 'respiratory', status: 'in' },
  { name: 'Budesonide 200 mcg', form: { en: 'Rotacaps · pack of 30', hi: 'रोटाकैप्स · 30 का पैक' }, category: 'respiratory', status: 'low' },
  { name: 'Montelukast 10 mg + Levocetirizine 5 mg', form: { en: 'Tablet · strip of 10', hi: 'टैबलेट · 10 की पट्टी' }, category: 'respiratory', status: 'in' },
  { name: 'Levothyroxine 50 mcg', form: { en: 'Tablet · strip of 30', hi: 'टैबलेट · 30 की पट्टी' }, category: 'hormonal', status: 'in' },
  { name: 'Vitamin D3 60,000 IU', form: { en: 'Sachet · pack of 4', hi: 'सैशे · 4 का पैक' }, category: 'nutraceuticals', status: 'in' },
  { name: 'Oral rehydration salts 21.8 g', form: { en: 'Sachet · pack of 5', hi: 'सैशे · 5 का पैक' }, category: 'nutraceuticals', status: 'in' },
  { name: 'Iron + Folic Acid', form: { en: 'Tablet · strip of 30', hi: 'टैबलेट · 30 की पट्टी' }, category: 'nutraceuticals', status: 'out' },
  { name: 'Digital thermometer', form: { en: 'Flexible tip · 1 unit', hi: 'लचीली टिप · 1 यूनिट' }, category: 'devices', status: 'in' },
  { name: 'Glucometer test strips', form: { en: 'Pack of 25 strips', hi: '25 स्ट्रिप का पैक' }, category: 'devices', status: 'low' },
  { name: 'Pulse oximeter', form: { en: 'Fingertip · 1 unit', hi: 'फिंगरटिप · 1 यूनिट' }, category: 'devices', status: 'out' },
  { name: 'N95 respirator masks', form: { en: 'Pack of 5', hi: '5 का पैक' }, category: 'devices', status: 'in' },
  { name: 'Sterile gauze dressing 10 × 10 cm', form: { en: 'Pack of 5', hi: '5 का पैक' }, category: 'devices', status: 'in' },
  { name: 'Hand sanitizer 500 mL', form: { en: '70% alcohol · pump bottle', hi: '70% अल्कोहल · पंप बोतल' }, category: 'devices', status: 'in' },
];

/* 20 fictional rows. Prices are per pack, in INR. */
export const PRICES = [
  { manufacturer: 'Arogya Labs Pvt. Ltd.', brand: 'Arogya-P 650', generic: 'Paracetamol 650 mg tablet', ptr: 22.4, ptc: 26.0 },
  { manufacturer: 'Arogya Labs Pvt. Ltd.', brand: 'Arogya-Ace SP', generic: 'Aceclofenac 100 mg + Paracetamol 325 mg tablet', ptr: 74.0, ptc: 86.0 },
  { manufacturer: 'Ganga Therapeutics', brand: 'Ganga-Pant 40', generic: 'Pantoprazole 40 mg tablet', ptr: 68.5, ptc: 79.0 },
  { manufacturer: 'Ganga Therapeutics', brand: 'Ganga-On 4', generic: 'Ondansetron 4 mg tablet', ptr: 31.2, ptc: 36.0 },
  { manufacturer: 'Kashi Life Sciences', brand: 'Kashi-Mox 500', generic: 'Amoxicillin 500 mg capsule', ptr: 86.0, ptc: 99.0 },
  { manufacturer: 'Kashi Life Sciences', brand: 'Kashi-Zith 500', generic: 'Azithromycin 500 mg tablet', ptr: 112.0, ptc: 129.0 },
  { manufacturer: 'Saryu Pharma', brand: 'Saryu-Cef 1g', generic: 'Ceftriaxone 1 g injection', ptr: 348.0, ptc: 399.0 },
  { manufacturer: 'Saryu Pharma', brand: 'Saryu-Met 400', generic: 'Metronidazole 400 mg tablet', ptr: 24.0, ptc: 28.0 },
  { manufacturer: 'Awadh Biotech', brand: 'Awadh-Met 500', generic: 'Metformin 500 mg tablet', ptr: 34.5, ptc: 40.0 },
  { manufacturer: 'Awadh Biotech', brand: 'Awadh-Gli 2', generic: 'Glimepiride 2 mg tablet', ptr: 79.0, ptc: 92.0 },
  { manufacturer: 'Awadh Biotech', brand: 'Awadh-Glar 100', generic: 'Insulin glargine 100 IU/mL pen', ptr: 690.0, ptc: 780.0 },
  { manufacturer: 'Tulsipur Healthcare', brand: 'Tulsi-Stat 10', generic: 'Atorvastatin 10 mg tablet', ptr: 92.0, ptc: 105.0 },
  { manufacturer: 'Tulsipur Healthcare', brand: 'Tulsi-Tel 40', generic: 'Telmisartan 40 mg tablet', ptr: 64.0, ptc: 74.0 },
  { manufacturer: 'Tulsipur Healthcare', brand: 'Tulsi-Aml 5', generic: 'Amlodipine 5 mg tablet', ptr: 26.0, ptc: 30.0 },
  { manufacturer: 'Gomti Formulations', brand: 'Gomti-Asp 75', generic: 'Aspirin 75 mg tablet', ptr: 18.0, ptc: 21.0 },
  { manufacturer: 'Gomti Formulations', brand: 'Gomti-Sal 100', generic: 'Salbutamol 100 mcg inhaler', ptr: 138.0, ptc: 159.0 },
  { manufacturer: 'Bundelkhand Labs', brand: 'Bundel-Bud 200', generic: 'Budesonide 200 mcg rotacap', ptr: 196.0, ptc: 225.0 },
  { manufacturer: 'Bundelkhand Labs', brand: 'Bundel-Mont LC', generic: 'Montelukast 10 mg + Levocetirizine 5 mg tablet', ptr: 142.0, ptc: 164.0 },
  { manufacturer: 'Kashi Life Sciences', brand: 'Kashi-Thy 50', generic: 'Levothyroxine 50 mcg tablet', ptr: 118.0, ptc: 136.0 },
  { manufacturer: 'Arogya Labs Pvt. Ltd.', brand: 'Arogya-D3 60K', generic: 'Cholecalciferol 60,000 IU sachet', ptr: 39.0, ptc: 45.0 },
];

/* File names of derived assets (generated by tools/qr.mjs and tools/build-assets.mjs). */
export const ASSETS = {
  qrPng: 'assets/img/qr-pharmacy.png',
  qrSvg: 'assets/img/qr-pharmacy.svg',
  posterPdf: {
    en: 'assets/downloads/awadh-counter-poster-a4-en.pdf',
    hi: 'assets/downloads/awadh-counter-poster-a4-hi.pdf',
  },
  posterPreview: {
    en: 'assets/img/poster-preview-en.webp',
    hi: 'assets/img/poster-preview-hi.webp',
  },
  posterPreviewWidth: 1240,
  posterPreviewHeight: 1754,
};

/* Demo counts expected by the spec (asserted at build time). */
export const EXPECTED = {
  stock: { total: 28, in: 20, low: 6, out: 2 },
  prices: 20,
  pharmacists: 2,
};
