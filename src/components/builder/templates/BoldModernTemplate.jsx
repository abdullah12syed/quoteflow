import { DOCUMENT_STATUSES, DOCUMENT_TYPES } from '../../../types/constants.js';
import {
  calculateTotals,
  formatDate,
  formatMoney,
  getInitials,
  hexToRgba,
  isLightColor,
} from '../../../lib/format.js';

export default function BoldModernTemplate({ doc, accentColor = '#4f46e5', showWatermark = false }) {
  const typeMeta = DOCUMENT_TYPES[doc.type] || DOCUMENT_TYPES.quote;
  const statusMeta = DOCUMENT_STATUSES[doc.status] || DOCUMENT_STATUSES.draft;
  const totals = calculateTotals(doc);
  const fmt = (val) => formatMoney(val, doc.currency);
  const items = doc.items || [];
  const lightAccent = isLightColor(accentColor);
  const headerText = lightAccent ? 'text-zinc-900' : 'text-white';
  const headerMuted = lightAccent ? 'text-zinc-900/70' : 'text-white/75';
  const chipBg = lightAccent ? 'bg-zinc-900/10 text-zinc-900' : 'bg-white/15 text-white';

  return (
    <div className="a4-sheet flex flex-col justify-between text-zinc-900 overflow-hidden">
      <div>
        {/* Full-bleed Bold Header Band */}
        <header
          className={`px-[15mm] py-[12mm] ${headerText}`}
          style={{ backgroundColor: accentColor }}
        >
          <div className="flex items-start justify-between gap-6">
            <div className="flex items-center gap-3.5 min-w-0">
              {doc.business?.logo ? (
                <img
                  src={doc.business.logo}
                  alt={doc.business.name || 'Logo'}
                  className="w-12 h-12 rounded-xl object-contain bg-white p-1.5 shadow-sm shrink-0"
                />
              ) : (
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-display font-extrabold text-base shrink-0 ${chipBg}`}>
                  {getInitials(doc.business?.name)}
                </div>
              )}
              <div className="min-w-0">
                <h1 className="font-display text-lg font-bold tracking-tight leading-tight">
                  {doc.business?.name || 'Your Business'}
                </h1>
                <p className={`text-[11px] mt-0.5 ${headerMuted}`}>
                  {[doc.business?.email, doc.business?.website].filter(Boolean).join(' · ')}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[9.5px] font-bold uppercase tracking-wider ${chipBg}`}>
                {statusMeta.label}
              </span>
            </div>
          </div>

          <div className="mt-8 flex items-end justify-between gap-6">
            <div>
              <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${headerMuted}`}>
                {doc.title || 'Project Proposal'}
              </p>
              <h2 className="mt-1 font-display text-[36px] font-extrabold tracking-tight uppercase leading-none">
                {typeMeta.label}
              </h2>
            </div>

            <div className="text-right">
              <p className={`text-[10px] uppercase tracking-[0.16em] ${headerMuted}`}>Reference</p>
              <p className="mt-0.5 font-display text-xl font-bold tabular-nums">
                #{doc.docNumber || 'DRAFT'}
              </p>
            </div>
          </div>
        </header>

        {/* Main Body */}
        <div className="px-[15mm] py-[10mm]">
          {/* Cards Row */}
          <section className="grid grid-cols-12 gap-4 mb-8">
            <div className="col-span-5 rounded-xl bg-zinc-50 border border-zinc-200/80 p-4">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-zinc-400 mb-1.5">
                Prepared For
              </p>
              <p className="text-[13.5px] font-bold text-zinc-900">
                {doc.client?.company || doc.client?.name || 'Client Name'}
              </p>
              {doc.client?.company && doc.client?.name && (
                <p className="text-[11px] text-zinc-600 mt-0.5">{doc.client.name}</p>
              )}
              {doc.client?.email && (
                <p className="text-[11px] text-zinc-500 mt-1">{doc.client.email}</p>
              )}
              {doc.client?.address && (
                <p className="text-[10.5px] text-zinc-400 mt-1 whitespace-pre-line leading-snug">
                  {doc.client.address}
                </p>
              )}
            </div>

            <div className="col-span-4 rounded-xl bg-zinc-50 border border-zinc-200/80 p-4">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-zinc-400 mb-1.5">
                From
              </p>
              <p className="text-[12.5px] font-bold text-zinc-900">
                {doc.business?.name || 'Your Business'}
              </p>
              {doc.business?.address && (
                <p className="text-[10.5px] text-zinc-500 mt-1 whitespace-pre-line leading-snug">
                  {doc.business.address}
                </p>
              )}
              {doc.business?.phone && (
                <p className="text-[10.5px] text-zinc-500 mt-1">{doc.business.phone}</p>
              )}
            </div>

            <div
              className="col-span-3 rounded-xl p-4 flex flex-col justify-between border"
              style={{
                backgroundColor: hexToRgba(accentColor, 0.08),
                borderColor: hexToRgba(accentColor, 0.22),
              }}
            >
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-zinc-500">
                  Issued
                </p>
                <p className="text-[11.5px] font-semibold text-zinc-900 tabular-nums">
                  {formatDate(doc.issueDate)}
                </p>
              </div>
              <div className="mt-2.5 pt-2.5 border-t border-zinc-900/10">
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-zinc-500">
                  {typeMeta.dueLabel}
                </p>
                <p className="text-[11.5px] font-bold tabular-nums" style={{ color: accentColor }}>
                  {formatDate(doc.dueDate)}
                </p>
              </div>
            </div>
          </section>

          {/* Line Items */}
          <section>
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-zinc-900">
                  <th className="py-2.5 pr-4 text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-500 w-[52%]">
                    Deliverable
                  </th>
                  <th className="py-2.5 px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-500 text-right w-[10%]">
                    Qty
                  </th>
                  <th className="py-2.5 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-500 text-right w-[19%]">
                    Rate
                  </th>
                  <th className="py-2.5 pl-3 text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-500 text-right w-[19%]">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/70">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-[12px] text-zinc-400 italic">
                      Add line items in the editor to populate this document.
                    </td>
                  </tr>
                ) : (
                  items.map((item) => {
                    const qty = Math.max(0, Number(item.quantity) || 0);
                    const price = Math.max(0, Number(item.unitPrice) || 0);
                    return (
                      <tr key={item.id}>
                        <td className="py-3.5 pr-4 align-top">
                          <p className="text-[13px] font-semibold text-zinc-900">
                            {item.description || 'Untitled Item'}
                          </p>
                          {item.detail && (
                            <p className="mt-0.5 text-[11px] text-zinc-500 leading-relaxed">
                              {item.detail}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-2 align-top text-right text-[12px] text-zinc-600 tabular-nums">
                          {qty}
                        </td>
                        <td className="py-3.5 px-3 align-top text-right text-[12px] text-zinc-600 tabular-nums whitespace-nowrap">
                          {fmt(price)}
                        </td>
                        <td className="py-3.5 pl-3 align-top text-right text-[13px] font-bold text-zinc-900 tabular-nums whitespace-nowrap">
                          {fmt(qty * price)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </section>

          {/* Totals Callout */}
          <section className="mt-8 grid grid-cols-12 gap-6 items-start print-avoid-break">
            <div className="col-span-6 space-y-4">
              {doc.notes?.trim() && (
                <div>
                  <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-zinc-400 mb-1">
                    Terms &amp; Notes
                  </p>
                  <p className="text-[11px] leading-relaxed text-zinc-600 whitespace-pre-line">
                    {doc.notes}
                  </p>
                </div>
              )}
              {doc.business?.paymentDetails?.trim() && (
                <div>
                  <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-zinc-400 mb-1">
                    Payment Info
                  </p>
                  <p className="text-[11px] leading-relaxed text-zinc-600 whitespace-pre-line">
                    {doc.business.paymentDetails}
                  </p>
                </div>
              )}
            </div>

            <div className="col-span-6">
              <div className="space-y-2 text-[12px] px-2 pb-3">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-zinc-900 tabular-nums">{fmt(totals.subtotal)}</span>
                </div>
                {totals.discountPercent > 0 && (
                  <div className="flex justify-between text-zinc-600">
                    <span>Discount ({totals.discountPercent}%)</span>
                    <span className="font-semibold text-emerald-700 tabular-nums">
                      −{fmt(totals.discountAmount)}
                    </span>
                  </div>
                )}
                {totals.taxPercent > 0 && (
                  <div className="flex justify-between text-zinc-600">
                    <span>Tax ({totals.taxPercent}%)</span>
                    <span className="font-semibold text-zinc-900 tabular-nums">{fmt(totals.taxAmount)}</span>
                  </div>
                )}
              </div>

              <div
                className={`rounded-xl px-5 py-4 flex items-center justify-between ${headerText}`}
                style={{ backgroundColor: accentColor }}
              >
                <div>
                  <p className={`text-[9.5px] font-bold uppercase tracking-[0.16em] ${headerMuted}`}>
                    {doc.status === 'paid' ? 'Total Paid' : 'Balance Due'}
                  </p>
                  <p className={`text-[10.5px] mt-0.5 ${headerMuted}`}>{doc.currency}</p>
                </div>
                <p className="font-display text-[24px] font-extrabold tracking-tight tabular-nums">
                  {fmt(totals.total)}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Footer */}
      <footer className="px-[15mm] py-4 border-t border-zinc-200 flex items-center justify-between text-[10px] text-zinc-400 print-avoid-break">
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full inline-block"
            style={{ backgroundColor: accentColor }}
          />
          <span className="font-medium text-zinc-600">{doc.business?.name || 'QuoteFlow'}</span>
          {doc.business?.taxId && <span>· {doc.business.taxId}</span>}
        </div>
        {showWatermark ? (
          <span className="font-medium text-zinc-400">Created with QuoteFlow</span>
        ) : (
          <span>{doc.business?.website || 'Thank you for your business.'}</span>
        )}
      </footer>
    </div>
  );
}
