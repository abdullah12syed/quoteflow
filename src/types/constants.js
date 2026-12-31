export const FREE_DOCUMENT_LIMIT = 3;

export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', label: 'US Dollar', locale: 'en-US' },
  PKR: { code: 'PKR', symbol: 'Rs.', label: 'Pakistani Rupee', locale: 'en-PK' },
  GBP: { code: 'GBP', symbol: '£', label: 'British Pound', locale: 'en-GB' },
  EUR: { code: 'EUR', symbol: '€', label: 'Euro', locale: 'en-IE' },
  AED: { code: 'AED', symbol: 'AED', label: 'UAE Dirham', locale: 'en-AE' },
};

export const CURRENCY_LIST = Object.values(CURRENCIES);

export const DOCUMENT_TYPES = {
  quote: { id: 'quote', label: 'Quote', prefix: 'QTE', dueLabel: 'Valid Until' },
  estimate: { id: 'estimate', label: 'Estimate', prefix: 'EST', dueLabel: 'Valid Until' },
  invoice: { id: 'invoice', label: 'Invoice', prefix: 'INV', dueLabel: 'Due Date' },
};

export const DOCUMENT_TYPE_LIST = Object.values(DOCUMENT_TYPES);

export const DOCUMENT_STATUSES = {
  draft: {
    id: 'draft',
    label: 'Draft',
    dotClass: 'bg-zinc-400',
    badgeClass: 'bg-zinc-100 text-zinc-700 ring-zinc-200',
    printClass: 'bg-zinc-100 text-zinc-700 border-zinc-300',
  },
  sent: {
    id: 'sent',
    label: 'Sent',
    dotClass: 'bg-blue-500',
    badgeClass: 'bg-blue-50 text-blue-700 ring-blue-200',
    printClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  paid: {
    id: 'paid',
    label: 'Paid',
    dotClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    printClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  overdue: {
    id: 'overdue',
    label: 'Overdue',
    dotClass: 'bg-rose-500',
    badgeClass: 'bg-rose-50 text-rose-700 ring-rose-200',
    printClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export const STATUS_LIST = Object.values(DOCUMENT_STATUSES);

export const TEMPLATES = {
  minimalist: {
    id: 'minimalist',
    name: 'Minimalist',
    description: 'Clean Swiss typography with subtle hairlines.',
    proOnly: false,
  },
  executive: {
    id: 'executive',
    name: 'Executive',
    description: 'Structured corporate grid with tinted summary.',
    proOnly: true,
  },
  'bold-modern': {
    id: 'bold-modern',
    name: 'Bold Modern',
    description: 'Full-width brand header with sharp contrast.',
    proOnly: true,
  },
};

export const TEMPLATE_LIST = Object.values(TEMPLATES);

export const DEFAULT_ACCENT_COLOR = '#18181b';

export const ACCENT_PRESETS = [
  { id: 'zinc', name: 'Obsidian', hex: '#18181b', proOnly: false },
  { id: 'indigo', name: 'Indigo', hex: '#4f46e5', proOnly: true },
  { id: 'blue', name: 'Cobalt', hex: '#2563eb', proOnly: true },
  { id: 'emerald', name: 'Emerald', hex: '#059669', proOnly: true },
  { id: 'teal', name: 'Deep Teal', hex: '#0f766e', proOnly: true },
  { id: 'amber', name: 'Terracotta', hex: '#c2410c', proOnly: true },
  { id: 'rose', name: 'Crimson', hex: '#be123c', proOnly: true },
  { id: 'slate', name: 'Slate Navy', hex: '#1e3a5f', proOnly: true },
];

export const DEFAULT_BUSINESS = {
  name: 'Northstar Studio',
  email: 'billing@northstar.studio',
  phone: '+1 (415) 555-0194',
  address: '548 Market St, Suite 42100\nSan Francisco, CA 94104',
  website: 'northstar.studio',
  taxId: 'EIN 84-2910482',
  paymentDetails: 'Bank: Mercury Business Checking\nRouting: 091311229 · Account: 9842104822\nReference: Include document number',
  logo: '',
};

export const DEFAULT_SETTINGS = {
  plan: 'free', // 'free' | 'pro'
  planType: 'free', // 'free' | 'monthly' | 'lifetime'
  licenseKey: '',
  defaultCurrency: 'USD',
  defaultTaxPercent: 10,
  defaultTerms: 'Payment is due within 14 days of the issue date. Thank you for your business.',
  defaultTemplate: 'minimalist',
  brandColor: DEFAULT_ACCENT_COLOR,
  business: DEFAULT_BUSINESS,
};
