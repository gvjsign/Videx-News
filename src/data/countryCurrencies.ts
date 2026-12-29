export interface CurrencyInfo {
  code: string;
  symbol: string;
  rate: number; // Rate relative to USD (USD = 1.0)
  name: string;
  formatLocale: string;
  taxCompliance: string;
  taxDesc: string;
  defaultPayoutMethods: Array<{
    id: string;
    label: string;
    desc: string;
    iconType: 'bank' | 'paypal' | 'stripe' | 'card' | 'wallet';
  }>;
}

export const COUNTRY_CURRENCY_MAP: Record<string, CurrencyInfo> = {
  US: {
    code: 'USD',
    symbol: '$',
    rate: 1.0,
    name: 'US Dollar (USD $)',
    formatLocale: 'en-US',
    taxCompliance: 'IRS Form W-9 / 1099-MISC (Verified)',
    taxDesc: 'Valid for United States Federal & State Tax Reporting • 0% Backup Withholding',
    defaultPayoutMethods: [
      { id: 'ach', label: 'Direct Deposit (ACH / Checking)', desc: 'Chase Bank •••• 4921', iconType: 'bank' },
      { id: 'paypal', label: 'PayPal Instant Transfer', desc: 'creator@videxhub.com', iconType: 'paypal' },
      { id: 'stripe', label: 'Stripe Express Connect', desc: 'Daily Automatic Payouts', iconType: 'stripe' },
      { id: 'wire', label: 'Domestic Wire Transfer', desc: 'Fedwire / ABA Routing', iconType: 'bank' },
    ],
  },
  IN: {
    code: 'INR',
    symbol: '₹',
    rate: 83.5,
    name: 'Indian Rupee (INR ₹)',
    formatLocale: 'en-IN',
    taxCompliance: 'PAN / GSTIN Compliance (Verified)',
    taxDesc: 'Valid for Indian Income Tax Assessment • TDS Section 194J Compliant',
    defaultPayoutMethods: [
      { id: 'bank_in', label: 'Direct Bank Transfer (NEFT / RTGS)', desc: 'HDFC Bank •••• 8842', iconType: 'bank' },
      { id: 'upi', label: 'UPI Instant (GPay / PhonePe / Paytm)', desc: 'creator@oksbi', iconType: 'wallet' },
      { id: 'razorpay', label: 'Razorpay / Cashfree Connect', desc: 'Instant Payout Ready', iconType: 'card' },
    ],
  },
  GB: {
    code: 'GBP',
    symbol: '£',
    rate: 0.79,
    name: 'British Pound (GBP £)',
    formatLocale: 'en-GB',
    taxCompliance: 'HMRC VAT & UTR Self-Assessment (Verified)',
    taxDesc: 'UK Tax Authority Registered • Zero-Rated Digital Export',
    defaultPayoutMethods: [
      { id: 'bacs', label: 'BACS Direct Credit (Sort Code)', desc: 'Barclays UK •••• 1044', iconType: 'bank' },
      { id: 'faster_pay', label: 'Faster Payments UK', desc: 'Instant Settlement Rail', iconType: 'wallet' },
      { id: 'paypal_gb', label: 'PayPal UK Creator Balance', desc: 'creator@videxhub.co.uk', iconType: 'paypal' },
    ],
  },
  DE: {
    code: 'EUR',
    symbol: '€',
    rate: 0.92,
    name: 'Euro (EUR €)',
    formatLocale: 'de-DE',
    taxCompliance: 'EU VAT Reverse-Charge (Verified)',
    taxDesc: 'Bundeszentralamt für Steuern Compliant • Ust-IdNr Active',
    defaultPayoutMethods: [
      { id: 'sepa', label: 'SEPA Direct Credit (IBAN)', desc: 'Deutsche Bank •••• 9210', iconType: 'bank' },
      { id: 'stripe_eu', label: 'Stripe Connect Europe', desc: 'Instant SEPA Credit', iconType: 'stripe' },
      { id: 'paypal_eu', label: 'PayPal Euro Payout', desc: 'creator@videxhub.de', iconType: 'paypal' },
    ],
  },
  FR: {
    code: 'EUR',
    symbol: '€',
    rate: 0.92,
    name: 'Euro (EUR €)',
    formatLocale: 'fr-FR',
    taxCompliance: 'EU VAT / SIRET Registered (Verified)',
    taxDesc: 'Direction Générale des Finances Publiques Compliant',
    defaultPayoutMethods: [
      { id: 'sepa_fr', label: 'SEPA Virement Bancaire (IBAN)', desc: 'BNP Paribas •••• 7731', iconType: 'bank' },
      { id: 'stripe_fr', label: 'Stripe Connect France', desc: 'Instant Virement', iconType: 'stripe' },
      { id: 'paypal_fr', label: 'PayPal France', desc: 'creator@videxhub.fr', iconType: 'paypal' },
    ],
  },
  CA: {
    code: 'CAD',
    symbol: 'CA$',
    rate: 1.36,
    name: 'Canadian Dollar (CAD CA$)',
    formatLocale: 'en-CA',
    taxCompliance: 'CRA Business Number & GST/HST (Verified)',
    taxDesc: 'Canada Revenue Agency Registered • T4A-NR Compliant',
    defaultPayoutMethods: [
      { id: 'interac', label: 'Interac e-Transfer', desc: 'Direct to creator@videxhub.ca', iconType: 'wallet' },
      { id: 'eft', label: 'EFT Direct Deposit', desc: 'RBC Royal Bank •••• 3912', iconType: 'bank' },
      { id: 'paypal_ca', label: 'PayPal Canada', desc: 'creator@videxhub.ca', iconType: 'paypal' },
    ],
  },
  AU: {
    code: 'AUD',
    symbol: 'A$',
    rate: 1.52,
    name: 'Australian Dollar (AUD A$)',
    formatLocale: 'en-AU',
    taxCompliance: 'ATO Australian Business Number (ABN Verified)',
    taxDesc: 'Australian Taxation Office Compliant • GST Withholding Free',
    defaultPayoutMethods: [
      { id: 'becs', label: 'Direct Entry / BSB Account', desc: 'Commonwealth Bank •••• 5521', iconType: 'bank' },
      { id: 'payid', label: 'PayID Instant Transfer', desc: 'payid:creator@videxhub.com.au', iconType: 'wallet' },
      { id: 'paypal_au', label: 'PayPal Australia', desc: 'creator@videxhub.com.au', iconType: 'paypal' },
    ],
  },
  JP: {
    code: 'JPY',
    symbol: '¥',
    rate: 154.0,
    name: 'Japanese Yen (JPY ¥)',
    formatLocale: 'ja-JP',
    taxCompliance: 'NTA Qualified Invoice Issuer (適格請求書発行事業者 認証済)',
    taxDesc: 'National Tax Agency Japan Registered • Consumption Tax Compliant',
    defaultPayoutMethods: [
      { id: 'zengin', label: 'Zengin Bank Transfer (全銀ネット振込)', desc: 'MUFG Bank •••• 4490', iconType: 'bank' },
      { id: 'stripe_jp', label: 'Stripe Japan Payout', desc: 'Standard Weekly Settlement', iconType: 'stripe' },
      { id: 'paypal_jp', label: 'PayPal Japan', desc: 'creator@videxhub.jp', iconType: 'paypal' },
    ],
  },
  BR: {
    code: 'BRL',
    symbol: 'R$',
    rate: 5.65,
    name: 'Brazilian Real (BRL R$)',
    formatLocale: 'pt-BR',
    taxCompliance: 'Receita Federal CPF/CNPJ (Verificado)',
    taxDesc: 'Conformidade Fiscal Brasil • Isenção Retenção Internacional',
    defaultPayoutMethods: [
      { id: 'pix', label: 'PIX Transferência Instantânea', desc: 'Chave PIX: creator@videxhub.com.br', iconType: 'wallet' },
      { id: 'ted', label: 'TED / Transferência Bancária', desc: 'Itaú Unibanco •••• 8820', iconType: 'bank' },
      { id: 'paypal_br', label: 'PayPal Brasil', desc: 'creator@videxhub.com.br', iconType: 'paypal' },
    ],
  },
  AE: {
    code: 'AED',
    symbol: 'AED',
    rate: 3.67,
    name: 'UAE Dirham (AED)',
    formatLocale: 'en-AE',
    taxCompliance: 'FTA Tax Registration Number (TRN Verified)',
    taxDesc: 'Federal Tax Authority UAE Compliant • 0% Free Zone Withholding',
    defaultPayoutMethods: [
      { id: 'uae_bank', label: 'UAE Central Bank Local Transfer', desc: 'Emirates NBD •••• 6192', iconType: 'bank' },
      { id: 'payoneer_ae', label: 'Payoneer Global Wallet', desc: 'Instant AED Clearance', iconType: 'wallet' },
      { id: 'stripe_ae', label: 'Stripe UAE Connect', desc: 'Daily Automatic Payouts', iconType: 'stripe' },
    ],
  },
  SG: {
    code: 'SGD',
    symbol: 'S$',
    rate: 1.35,
    name: 'Singapore Dollar (SGD S$)',
    formatLocale: 'en-SG',
    taxCompliance: 'IRAS Tax Identification Number (Verified)',
    taxDesc: 'Inland Revenue Authority of Singapore Compliant • Zero GST Export',
    defaultPayoutMethods: [
      { id: 'paynow', label: 'PayNow Instant Transfer (UEN/Mobile)', desc: 'PayNow: creator@videxhub.sg', iconType: 'wallet' },
      { id: 'fast_sg', label: 'FAST Local Bank Transfer', desc: 'DBS Bank •••• 3021', iconType: 'bank' },
      { id: 'paypal_sg', label: 'PayPal Singapore', desc: 'creator@videxhub.sg', iconType: 'paypal' },
    ],
  },
  MX: {
    code: 'MXN',
    symbol: 'MX$',
    rate: 19.8,
    name: 'Mexican Peso (MXN MX$)',
    formatLocale: 'es-MX',
    taxCompliance: 'SAT RFC con Homoclave (Verificado)',
    taxDesc: 'Servicio de Administración Tributaria México • Régimen Simplificado',
    defaultPayoutMethods: [
      { id: 'spei', label: 'SPEI Transferencia Interbancaria', desc: 'BBVA México •••• 9912', iconType: 'bank' },
      { id: 'stripe_mx', label: 'Stripe Connect México', desc: 'Liquidación Diaria SPEI', iconType: 'stripe' },
      { id: 'paypal_mx', label: 'PayPal México', desc: 'creator@videxhub.mx', iconType: 'paypal' },
    ],
  },
  CH: {
    code: 'CHF',
    symbol: 'CHF',
    rate: 0.90,
    name: 'Swiss Franc (CHF)',
    formatLocale: 'de-CH',
    taxCompliance: 'ESTV Swiss VAT Compliance (Verified)',
    taxDesc: 'Federal Tax Administration Switzerland Registered',
    defaultPayoutMethods: [
      { id: 'sic_ch', label: 'SIC Swiss Interbank Clearing', desc: 'UBS Switzerland •••• 2011', iconType: 'bank' },
      { id: 'iban_ch', label: 'SEPA / Swiss IBAN Transfer', desc: 'Credit Suisse •••• 8109', iconType: 'bank' },
    ],
  },
  AU_DEFAULT: {
    code: 'AUD',
    symbol: 'A$',
    rate: 1.52,
    name: 'Australian Dollar (AUD A$)',
    formatLocale: 'en-AU',
    taxCompliance: 'ATO ABN Registered',
    taxDesc: 'Australian Taxation Office Compliant',
    defaultPayoutMethods: [
      { id: 'becs', label: 'Direct Entry / BSB Account', desc: 'Commonwealth Bank •••• 5521', iconType: 'bank' },
    ],
  },
};

export const getCurrencyForCountry = (countryCode: string): CurrencyInfo => {
  const normalized = (countryCode || 'US').toUpperCase();
  if (COUNTRY_CURRENCY_MAP[normalized]) {
    return COUNTRY_CURRENCY_MAP[normalized];
  }
  
  // Eurozone fallback
  const eurozone = ['AT', 'BE', 'CY', 'EE', 'FI', 'FR', 'DE', 'GR', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PT', 'SK', 'SI', 'ES'];
  if (eurozone.includes(normalized)) {
    return COUNTRY_CURRENCY_MAP.DE;
  }

  // Global fallback (USD with W-8BEN international tax treaty)
  return {
    code: 'USD',
    symbol: '$',
    rate: 1.0,
    name: 'US Dollar (USD $)',
    formatLocale: 'en-US',
    taxCompliance: 'IRS Form W-8BEN International Treaty (Verified)',
    taxDesc: 'Exempt from US Backup Withholding under Bilateral Double Taxation Treaty',
    defaultPayoutMethods: [
      { id: 'global_wire', label: 'SWIFT International Wire Transfer', desc: 'Direct to Local Bank (USD / Local FX)', iconType: 'bank' },
      { id: 'payoneer', label: 'Payoneer Global Cross-Border Wallet', desc: 'Instant Low-Fee Clearance', iconType: 'wallet' },
      { id: 'paypal_intl', label: 'PayPal International Creator Payout', desc: 'creator@videxhub.com', iconType: 'paypal' },
    ],
  };
};

export const formatCurrencyAmount = (usdAmount: number, countryCode: string = 'US'): string => {
  const currency = getCurrencyForCountry(countryCode);
  const localAmount = usdAmount * currency.rate;

  if (currency.code === 'JPY' || currency.code === 'KRW') {
    return `${currency.symbol}${Math.round(localAmount).toLocaleString(currency.formatLocale)}`;
  }

  if (currency.code === 'INR') {
    return `${currency.symbol}${Math.round(localAmount).toLocaleString('en-IN')}`;
  }

  return `${currency.symbol}${localAmount.toLocaleString(currency.formatLocale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};
