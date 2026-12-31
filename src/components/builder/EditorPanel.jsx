import { useRef, useState } from 'react';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Plus,
  Trash2,
  User,
  Copy,
  AlertTriangle,
  Save,
  UserPlus,
} from 'lucide-react';
import {
  CURRENCY_LIST,
  DOCUMENT_TYPE_LIST,
  DOCUMENT_TYPES,
  STATUS_LIST,
} from '../../types/constants.js';
import { calculateTotals, clampPercent, formatMoney, generateId, isDocPastDue } from '../../lib/format.js';

const inputClass =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 transition-all';

const labelClass = 'block text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 mb-1.5';

function SectionCard({ title, icon: Icon, badge, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="bg-white rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-zinc-50/70 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2 min-w-0">
          {Icon && <Icon className="w-4 h-4 text-zinc-500 shrink-0" />}
          <h3 className="text-[13px] font-semibold text-zinc-900 truncate">{title}</h3>
          {badge && (
            <span className="text-[10.5px] font-medium text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-full">
              {badge}
            </span>
          )}
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-zinc-400 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
        )}
      </button>
      {open && <div className="px-4 pb-4 pt-1 border-t border-zinc-100">{children}</div>}
    </section>
  );
}

export default function EditorPanel({
  doc,
  clients,
  onChange,
  onSaveClientFromDoc,
  onSyncBusinessDefaults,
  onNotify,
}) {
  const logoInputRef = useRef(null);
  const totals = calculateTotals(doc);
  const fmt = (val) => formatMoney(val, doc.currency);
  const typeMeta = DOCUMENT_TYPES[doc.type] || DOCUMENT_TYPES.quote;
  const pastDue = isDocPastDue(doc);

  const updateField = (patch) => onChange({ ...doc, ...patch });

  const updateBusiness = (patch) =>
    onChange({ ...doc, business: { ...(doc.business || {}), ...patch } });

  const updateClient = (patch) =>
    onChange({ ...doc, client: { ...(doc.client || {}), ...patch } });

  const handleSelectClient = (clientId) => {
    if (!clientId) {
      updateField({ clientId: '' });
      return;
    }
    const found = clients.find((c) => c.id === clientId);
    if (found) {
      updateField({
        clientId: found.id,
        client: {
          name: found.name || '',
          company: found.company || '',
          email: found.email || '',
          phone: found.phone || '',
          address: found.address || '',
        },
      });
    }
  };

  const handleTypeChange = (nextType) => {
    const oldPrefix = DOCUMENT_TYPES[doc.type]?.prefix || 'QTE';
    const nextPrefix = DOCUMENT_TYPES[nextType]?.prefix || 'QTE';
    let nextNumber = doc.docNumber || '';
    if (nextNumber.startsWith(`${oldPrefix}-`)) {
      nextNumber = nextNumber.replace(`${oldPrefix}-`, `${nextPrefix}-`);
    }
    updateField({ type: nextType, docNumber: nextNumber });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify?.('Please upload a PNG, JPG, SVG, or WebP image.', 'error');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      onNotify?.('Logo must be under 1.5 MB to keep local storage fast.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateBusiness({ logo: String(reader.result || '') });
      onNotify?.('Logo uploaded', 'success');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const updateItem = (itemId, patch) => {
    const items = (doc.items || []).map((item) => (item.id === itemId ? { ...item, ...patch } : item));
    updateField({ items });
  };

  const addItem = () => {
    const nextItem = {
      id: generateId('item'),
      description: '',
      detail: '',
      quantity: 1,
      unitPrice: 0,
    };
    updateField({ items: [...(doc.items || []), nextItem] });
  };

  const duplicateItem = (item) => {
    const copy = { ...item, id: generateId('item') };
    const idx = (doc.items || []).findIndex((i) => i.id === item.id);
    const next = [...(doc.items || [])];
    next.splice(idx + 1, 0, copy);
    updateField({ items: next });
  };

  const removeItem = (itemId) => {
    updateField({ items: (doc.items || []).filter((i) => i.id !== itemId) });
  };

  const moveItem = (idx, dir) => {
    const list = [...(doc.items || [])];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    updateField({ items: list });
  };

  return (
    <div className="space-y-4 pb-10">
      {/* Document Type & Meta */}
      <div className="bg-white rounded-xl border border-zinc-200 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4">
        <div>
          <label className={labelClass}>Document Type</label>
          <div className="grid grid-cols-3 p-1 rounded-xl bg-zinc-100 border border-zinc-200/70 gap-1">
            {DOCUMENT_TYPE_LIST.map((t) => {
              const active = doc.type === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleTypeChange(t.id)}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-zinc-900 shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="doc-number" className={labelClass}>
              Reference #
            </label>
            <input
              id="doc-number"
              type="text"
              className={`${inputClass} tabular-nums font-medium`}
              value={doc.docNumber || ''}
              onChange={(e) => updateField({ docNumber: e.target.value })}
              placeholder="QTE-2026-001"
            />
          </div>

          <div>
            <label htmlFor="doc-status" className={labelClass}>
              Status
            </label>
            <select
              id="doc-status"
              className={inputClass}
              value={doc.status || 'draft'}
              onChange={(e) => updateField({ status: e.target.value })}
            >
              {STATUS_LIST.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <label htmlFor="doc-currency" className={labelClass}>
              Currency
            </label>
            <select
              id="doc-currency"
              className={inputClass}
              value={doc.currency || 'USD'}
              onChange={(e) => updateField({ currency: e.target.value })}
            >
              {CURRENCY_LIST.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.symbol}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="doc-title" className={labelClass}>
            Project Title
          </label>
          <input
            id="doc-title"
            type="text"
            className={inputClass}
            value={doc.title || ''}
            onChange={(e) => updateField({ title: e.target.value })}
            placeholder="e.g., Website Redesign & Design System"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="doc-issue-date" className={labelClass}>
              Issue Date
            </label>
            <input
              id="doc-issue-date"
              type="date"
              className={`${inputClass} tabular-nums`}
              value={doc.issueDate || ''}
              onChange={(e) => updateField({ issueDate: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="doc-due-date" className={labelClass}>
              {typeMeta.dueLabel}
            </label>
            <input
              id="doc-due-date"
              type="date"
              className={`${inputClass} tabular-nums`}
              value={doc.dueDate || ''}
              onChange={(e) => updateField({ dueDate: e.target.value })}
            />
          </div>
        </div>

        {pastDue && doc.status !== 'overdue' && (
          <div className="flex items-center justify-between gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              Past {typeMeta.dueLabel.toLowerCase()}. Mark as Overdue?
            </span>
            <button
              type="button"
              onClick={() => updateField({ status: 'overdue' })}
              className="font-semibold underline hover:text-amber-950 cursor-pointer shrink-0"
            >
              Mark Overdue
            </button>
          </div>
        )}
      </div>

      {/* Business Profile (Collapsible) */}
      <SectionCard
        title="From — Your Business"
        icon={Building2}
        badge={doc.business?.name || 'Not set'}
        defaultOpen={false}
      >
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-3">
            {doc.business?.logo ? (
              <div className="relative group">
                <img
                  src={doc.business.logo}
                  alt="Business logo"
                  className="w-14 h-14 rounded-xl object-contain border border-zinc-200 bg-white p-1"
                />
                <button
                  type="button"
                  onClick={() => updateBusiness({ logo: '' })}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center shadow hover:bg-rose-600 transition-colors cursor-pointer"
                  title="Remove logo"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="w-14 h-14 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 hover:bg-zinc-100 hover:border-zinc-400 flex flex-col items-center justify-center text-zinc-500 transition-colors cursor-pointer shrink-0"
              >
                <ImagePlus className="w-4 h-4" />
                <span className="text-[10px] font-medium mt-0.5">Logo</span>
              </button>
            )}

            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-zinc-800">Brand Logo</p>
              <p className="text-[11px] text-zinc-500">PNG, JPG, SVG, or WebP (max 1.5 MB)</p>
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="mt-1 text-xs font-semibold text-zinc-900 underline underline-offset-2 hover:text-zinc-600 cursor-pointer"
              >
                {doc.business?.logo ? 'Replace logo' : 'Upload logo'}
              </button>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoUpload}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Business Name</label>
              <input
                type="text"
                className={inputClass}
                value={doc.business?.name || ''}
                onChange={(e) => updateBusiness({ name: e.target.value })}
                placeholder="Northstar Studio"
              />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input
                type="email"
                className={inputClass}
                value={doc.business?.email || ''}
                onChange={(e) => updateBusiness({ email: e.target.value })}
                placeholder="billing@studio.com"
              />
            </div>
            <div>
              <label className={labelClass}>Phone</label>
              <input
                type="text"
                className={inputClass}
                value={doc.business?.phone || ''}
                onChange={(e) => updateBusiness({ phone: e.target.value })}
                placeholder="+1 (415) 555-0194"
              />
            </div>
            <div>
              <label className={labelClass}>Website</label>
              <input
                type="text"
                className={inputClass}
                value={doc.business?.website || ''}
                onChange={(e) => updateBusiness({ website: e.target.value })}
                placeholder="northstar.studio"
              />
            </div>
            <div>
              <label className={labelClass}>Tax ID / Registration</label>
              <input
                type="text"
                className={inputClass}
                value={doc.business?.taxId || ''}
                onChange={(e) => updateBusiness({ taxId: e.target.value })}
                placeholder="EIN / VAT / NTN"
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Address</label>
              <textarea
                rows={2}
                className={inputClass}
                value={doc.business?.address || ''}
                onChange={(e) => updateBusiness({ address: e.target.value })}
                placeholder="Street, City, Postal Code"
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Payment / Bank Details</label>
              <textarea
                rows={2}
                className={inputClass}
                value={doc.business?.paymentDetails || ''}
                onChange={(e) => updateBusiness({ paymentDetails: e.target.value })}
                placeholder="Bank name, IBAN/Routing, Account number..."
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => onSyncBusinessDefaults?.(doc.business)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-xs font-medium text-zinc-700 transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save as default business profile
            </button>
          </div>
        </div>
      </SectionCard>

      {/* Client Details */}
      <SectionCard
        title="Bill To — Client Details"
        icon={User}
        badge={doc.client?.company || doc.client?.name || 'Empty'}
        defaultOpen={true}
      >
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-end gap-2">
            <div className="flex-1 min-w-[180px]">
              <label className={labelClass}>Load Saved Client</label>
              <select
                className={inputClass}
                value={doc.clientId || ''}
                onChange={(e) => handleSelectClient(e.target.value)}
              >
                <option value="">Custom / New client...</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.company ? `${c.company} (${c.name})` : c.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => onSaveClientFromDoc?.(doc.client)}
              disabled={!doc.client?.name && !doc.client?.company}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-zinc-700 transition-colors cursor-pointer shrink-0"
              title="Save this client to your directory"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Save Client
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Company</label>
              <input
                type="text"
                className={inputClass}
                value={doc.client?.company || ''}
                onChange={(e) => updateClient({ company: e.target.value })}
                placeholder="Lumina Labs Inc."
              />
            </div>
            <div>
              <label className={labelClass}>Contact Name</label>
              <input
                type="text"
                className={inputClass}
                value={doc.client?.name || ''}
                onChange={(e) => updateClient({ name: e.target.value })}
                placeholder="Elena Rostova"
              />
            </div>
            <div>
              <label className={labelClass}>Client Email</label>
              <input
                type="email"
                className={inputClass}
                value={doc.client?.email || ''}
                onChange={(e) => updateClient({ email: e.target.value })}
                placeholder="finance@client.com"
              />
            </div>
            <div>
              <label className={labelClass}>Client Phone</label>
              <input
                type="text"
                className={inputClass}
                value={doc.client?.phone || ''}
                onChange={(e) => updateClient({ phone: e.target.value })}
                placeholder="+1 (650) 555-0148"
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Billing Address</label>
              <textarea
                rows={2}
                className={inputClass}
                value={doc.client?.address || ''}
                onChange={(e) => updateClient({ address: e.target.value })}
                placeholder="Street, City, Country"
              />
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Line Items */}
      <section className="bg-white rounded-xl border border-zinc-200 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-[13px] font-semibold text-zinc-900">Line Items</h3>
            <p className="text-[11px] text-zinc-500">
              {(doc.items || []).length} item{(doc.items || []).length === 1 ? '' : 's'} · Auto-calculated totals
            </p>
          </div>
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Item
          </button>
        </div>

        <div className="space-y-2.5">
          {(doc.items || []).length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-200 py-8 text-center">
              <p className="text-xs text-zinc-500">No line items yet.</p>
              <button
                type="button"
                onClick={addItem}
                className="mt-2 text-xs font-semibold text-zinc-900 underline cursor-pointer"
              >
                Add your first item
              </button>
            </div>
          ) : (
            (doc.items || []).map((item, idx) => {
              const qty = Math.max(0, Number(item.quantity) || 0);
              const price = Math.max(0, Number(item.unitPrice) || 0);
              const lineTotal = qty * price;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 space-y-2.5"
                >
                  <div className="flex items-start gap-2">
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        className={inputClass}
                        value={item.description}
                        onChange={(e) => updateItem(item.id, { description: e.target.value })}
                        placeholder="Item or service title"
                      />
                      <input
                        type="text"
                        className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-600 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 transition-all"
                        value={item.detail || ''}
                        onChange={(e) => updateItem(item.id, { detail: e.target.value })}
                        placeholder="Optional deliverable detail or scope note..."
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-3">
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                        Qty
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        className={`${inputClass} tabular-nums py-1.5`}
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(item.id, {
                            quantity: e.target.value === '' ? '' : Math.max(0, Number(e.target.value)),
                          })
                        }
                      />
                    </div>
                    <div className="col-span-4">
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                        Unit Price
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        className={`${inputClass} tabular-nums py-1.5`}
                        value={item.unitPrice}
                        onChange={(e) =>
                          updateItem(item.id, {
                            unitPrice: e.target.value === '' ? '' : Math.max(0, Number(e.target.value)),
                          })
                        }
                      />
                    </div>
                    <div className="col-span-5 flex items-center justify-between gap-2 pb-1.5">
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                          Total
                        </p>
                        <p className="text-sm font-bold text-zinc-900 tabular-nums truncate">
                          {fmt(lineTotal)}
                        </p>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveItem(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 rounded text-zinc-400 hover:text-zinc-800 hover:bg-zinc-200/70 disabled:opacity-30 cursor-pointer"
                          title="Move up"
                        >
                          <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(idx, 1)}
                          disabled={idx === (doc.items || []).length - 1}
                          className="p-1 rounded text-zinc-400 hover:text-zinc-800 hover:bg-zinc-200/70 disabled:opacity-30 cursor-pointer"
                          title="Move down"
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateItem(item)}
                          className="p-1 rounded text-zinc-400 hover:text-zinc-800 hover:bg-zinc-200/70 cursor-pointer"
                          title="Duplicate item"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="p-1 rounded text-zinc-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Adjustments & Summary */}
        <div className="pt-3 border-t border-zinc-100 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="doc-discount" className={labelClass}>
              Discount (%)
            </label>
            <input
              id="doc-discount"
              type="number"
              min="0"
              max="100"
              step="any"
              className={`${inputClass} tabular-nums`}
              value={doc.discountPercent ?? 0}
              onChange={(e) =>
                updateField({
                  discountPercent: e.target.value === '' ? 0 : clampPercent(e.target.value),
                })
              }
            />
          </div>
          <div>
            <label htmlFor="doc-tax" className={labelClass}>
              Tax (%)
            </label>
            <input
              id="doc-tax"
              type="number"
              min="0"
              max="100"
              step="any"
              className={`${inputClass} tabular-nums`}
              value={doc.taxPercent ?? 0}
              onChange={(e) =>
                updateField({
                  taxPercent: e.target.value === '' ? 0 : clampPercent(e.target.value),
                })
              }
            />
          </div>
        </div>

        <div className="rounded-xl bg-zinc-50 border border-zinc-200/80 p-3.5 space-y-1.5 text-xs">
          <div className="flex justify-between text-zinc-600">
            <span>Subtotal</span>
            <span className="tabular-nums font-medium text-zinc-800">{fmt(totals.subtotal)}</span>
          </div>
          {totals.discountPercent > 0 && (
            <div className="flex justify-between text-zinc-600">
              <span>Discount ({totals.discountPercent}%)</span>
              <span className="tabular-nums text-emerald-700">−{fmt(totals.discountAmount)}</span>
            </div>
          )}
          {totals.taxPercent > 0 && (
            <div className="flex justify-between text-zinc-600">
              <span>Tax ({totals.taxPercent}%)</span>
              <span className="tabular-nums text-zinc-800">+{fmt(totals.taxAmount)}</span>
            </div>
          )}
          <div className="flex justify-between items-baseline pt-2 mt-1 border-t border-zinc-200 text-sm font-bold text-zinc-900">
            <span>Total</span>
            <span className="tabular-nums">{fmt(totals.total)}</span>
          </div>
        </div>
      </section>

      {/* Notes & Terms */}
      <section className="bg-white rounded-xl border border-zinc-200 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <label htmlFor="doc-notes" className={labelClass}>
          Terms, Notes &amp; Payment Policy
        </label>
        <textarea
          id="doc-notes"
          rows={3}
          className={inputClass}
          value={doc.notes || ''}
          onChange={(e) => updateField({ notes: e.target.value })}
          placeholder="Payment is due within 14 days. Thank you for your business!"
        />
      </section>
    </div>
  );
}
