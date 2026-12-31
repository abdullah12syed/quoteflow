import { CURRENCIES, DOCUMENT_TYPES, DEFAULT_ACCENT_COLOR } from '../types/constants.js';

export function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function formatMoney(amount, currencyCode = 'USD') {
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const currency = CURRENCIES[currencyCode] || CURRENCIES.USD;

  if (currency.code === 'PKR') {
    const formatted = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(safeAmount);
    return `PKR ${formatted}`;
  }

  if (currency.code === 'AED') {
    const formatted = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount);
    return `AED ${formatted}`;
  }

  try {
    return new Intl.NumberFormat(currency.locale, {
      style: 'currency',
      currency: currency.code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount);
  } catch {
    return `${currency.symbol}${safeAmount.toFixed(2)}`;
  }
}

export function formatCompactMoney(amount, currencyCode = 'USD') {
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const currency = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const abs = Math.abs(safeAmount);
  if (abs >= 1_000_000) {
    return `${currency.code === 'PKR' ? 'PKR ' : currency.code === 'AED' ? 'AED ' : currency.symbol}${(safeAmount / 1_000_000).toFixed(2)}M`;
  }
  return formatMoney(safeAmount, currencyCode);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const parts = String(dateStr).split('-');
  if (parts.length === 3) {
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
  }
  const fallback = new Date(dateStr);
  if (Number.isNaN(fallback.getTime())) return dateStr;
  return fallback.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseIso, days) {
  const parts = String(baseIso || todayISO()).split('-');
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  date.setDate(date.getDate() + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function clampPercent(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, num));
}

export function calculateTotals(doc) {
  const items = Array.isArray(doc?.items) ? doc.items : [];
  const subtotal = items.reduce((sum, item) => {
    const qty = Math.max(0, Number(item.quantity) || 0);
    const price = Math.max(0, Number(item.unitPrice) || 0);
    return sum + qty * price;
  }, 0);

  const discountPercent = clampPercent(doc?.discountPercent);
  const taxPercent = clampPercent(doc?.taxPercent);

  const discountAmount = subtotal * (discountPercent / 100);
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = taxableAmount * (taxPercent / 100);
  const total = taxableAmount + taxAmount;

  return {
    subtotal,
    discountPercent,
    discountAmount,
    taxableAmount,
    taxPercent,
    taxAmount,
    total,
  };
}

export function generateNextDocNumber(type, existingDocs = []) {
  const meta = DOCUMENT_TYPES[type] || DOCUMENT_TYPES.quote;
  const year = new Date().getFullYear();
  const pattern = new RegExp(`^${meta.prefix}-${year}-(\\d+)$`);
  let maxSeq = 0;

  for (const doc of existingDocs) {
    const match = String(doc.docNumber || '').match(pattern);
    if (match) {
      maxSeq = Math.max(maxSeq, Number(match[1]));
    }
  }

  return `${meta.prefix}-${year}-${String(maxSeq + 1).padStart(3, '0')}`;
}

export function isLightColor(hex) {
  const clean = String(hex || DEFAULT_ACCENT_COLOR).replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62;
}

export function hexToRgba(hex, alpha = 0.08) {
  const clean = String(hex || DEFAULT_ACCENT_COLOR).replace('#', '');
  if (clean.length !== 6) return `rgba(24, 24, 27, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getInitials(name = '') {
  const words = String(name).trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'QF';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function buildWhatsAppSummary(doc, isPro = false) {
  const meta = DOCUMENT_TYPES[doc.type] || DOCUMENT_TYPES.quote;
  const totals = calculateTotals(doc);
  const fmt = (val) => formatMoney(val, doc.currency);

  const lines = [];
  lines.push(`*${meta.label.toUpperCase()} — ${doc.docNumber || 'DRAFT'}*`);
  lines.push(`From: ${doc.business?.name || 'Your Business'}`);
  if (doc.client?.name) {
    lines.push(`For: ${doc.client.name}${doc.client.company ? ` (${doc.client.company})` : ''}`);
  }
  lines.push(`─────────────────────`);
  lines.push(`Issue Date: ${formatDate(doc.issueDate)}`);
  lines.push(`${meta.dueLabel}: ${formatDate(doc.dueDate)}`);
  if (doc.title) {
    lines.push(`Project: ${doc.title}`);
  }
  lines.push('');
  lines.push('*Summary of Services:*');

  const validItems = (doc.items || []).filter((item) => item.description?.trim() || Number(item.unitPrice) > 0);
  if (validItems.length === 0) {
    lines.push('• No line items added yet');
  } else {
    validItems.forEach((item) => {
      const qty = Math.max(0, Number(item.quantity) || 0);
      const price = Math.max(0, Number(item.unitPrice) || 0);
      lines.push(`• ${item.description || 'Item'} (${qty} × ${fmt(price)}) — ${fmt(qty * price)}`);
    });
  }

  lines.push('');
  lines.push(`Subtotal: ${fmt(totals.subtotal)}`);
  if (totals.discountPercent > 0) {
    lines.push(`Discount (${totals.discountPercent}%): -${fmt(totals.discountAmount)}`);
  }
  if (totals.taxPercent > 0) {
    lines.push(`Tax (${totals.taxPercent}%): +${fmt(totals.taxAmount)}`);
  }
  lines.push(`*Total Due: ${fmt(totals.total)}*`);

  if (doc.notes?.trim()) {
    lines.push('');
    lines.push(`Notes: ${doc.notes.trim()}`);
  }

  if (doc.business?.email || doc.business?.phone) {
    lines.push('');
    const contact = [doc.business?.email, doc.business?.phone].filter(Boolean).join(' · ');
    lines.push(`Questions? Reply here or reach us at ${contact}`);
  }

  if (!isPro) {
    lines.push('');
    lines.push('_Created with QuoteFlow_');
  }

  return lines.join('\n');
}

export function buildEmailSummary(doc) {
  const meta = DOCUMENT_TYPES[doc.type] || DOCUMENT_TYPES.quote;
  const totals = calculateTotals(doc);
  const fmt = (val) => formatMoney(val, doc.currency);

  const subject = `${meta.label} ${doc.docNumber} from ${doc.business?.name || 'QuoteFlow'}${doc.title ? ` — ${doc.title}` : ''}`;
  const greeting = doc.client?.name ? `Hi ${doc.client.name},` : 'Hello,';
  const bodyLines = [
    greeting,
    '',
    `Please find below the summary for ${meta.label.toLowerCase()} ${doc.docNumber}${doc.title ? ` (${doc.title})` : ''}.`,
    '',
    `Issue Date: ${formatDate(doc.issueDate)}`,
    `${meta.dueLabel}: ${formatDate(doc.dueDate)}`,
    `Total Amount: ${fmt(totals.total)}`,
    '',
    'Line Items:',
    ...(doc.items || []).map((item) => {
      const qty = Math.max(0, Number(item.quantity) || 0);
      const price = Math.max(0, Number(item.unitPrice) || 0);
      return `- ${item.description || 'Item'}: ${qty} x ${fmt(price)} = ${fmt(qty * price)}`;
    }),
    '',
    `Subtotal: ${fmt(totals.subtotal)}`,
    ...(totals.discountPercent > 0 ? [`Discount (${totals.discountPercent}%): -${fmt(totals.discountAmount)}`] : []),
    ...(totals.taxPercent > 0 ? [`Tax (${totals.taxPercent}%): ${fmt(totals.taxAmount)}`] : []),
    `Total: ${fmt(totals.total)}`,
    '',
    ...(doc.notes?.trim() ? [`Notes & Terms:\n${doc.notes.trim()}`, ''] : []),
    'Please let me know if you have any questions or would like to proceed.',
    '',
    'Best regards,',
    doc.business?.name || '',
    [doc.business?.email, doc.business?.phone].filter(Boolean).join(' | '),
  ];

  return { subject, body: bodyLines.join('\n').trim() };
}

export function isDocPastDue(doc) {
  if (!doc || doc.status === 'paid' || doc.status === 'draft' || !doc.dueDate) return false;
  return doc.dueDate < todayISO();
}

export function buildPdfTitle(doc) {
  const parts = [doc?.docNumber || 'QuoteFlow', doc?.client?.company || doc?.client?.name].filter(Boolean);
  return parts.join(' - ').replace(/[\\/:*?"<>|]+/g, '');
}
