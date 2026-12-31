import { DOCUMENT_STATUSES, DOCUMENT_TYPES } from '../../../types/constants.js';
import { calculateTotals, formatDate, formatMoney, getInitials, hexToRgba } from '../../../lib/format.js';

export default function ExecutiveTemplate({ doc, accentColor = '#1e3a5f', showWatermark = false }) {
  const typeMeta = DOCUMENT_TYPES[doc.type] || DOCUMENT_TYPES.quote;
  const statusMeta = DOCUMENT_STATUSES[doc.status] || DOCUMENT_STATUSES.draft;
  const totals = calculateTotals(doc);
  const fmt = (val) => formatMoney(val, doc.currency);
  const items = doc.items || [];
  const tintBg = hexToRgba(accentColor, 0.06);
  const tintBorder = hexToRgba(accentColor, 0.18);

  return (
    <div className="a4-sheet flex flex-col justify-between text-zinc-900 overflow-hidden">
      {/* Top Executive Accent Bar */}
      <div>
        <div className="h-[6px] w-full" style={{ backgroundColor: accentColor }} />

        <div className="px-[15mm] pt-[12mm] pb-[12mm]">
          {/* Header */}
          <header className="flex items-start justify-between gap-8 pb-7">
            <div className="min-w-0">
              <div className="flex items-center gap-3.5">
                {doc.business?.logo ? (
                  <img
                    src={doc.business.logo}
                    alt={doc.business.name || 'Logo'}
                    className="w-12 h-12 rounded-md object-contain border border-zinc-200 bg-white p-1 shrink-0"
                  />
                ) : (
                  <div
                    className="w-11 h-11 rounded-md flex items-center justify-center text-white font-display font-bold text-sm shrink-0"
                    style={{ backgroundColor: accentColor }}
                  >
                    {getInitials(doc.business?.name)}
                  </div>
                )}
                <div>
                  <h1 className="font-display text-xl font-bold tracking-tight text-zinc-900">
                    {doc.business?.name || 'Your Business'}
                  </h1>
                  {doc.business?.website && (
                    <p className="text-[11px] font-medium" style={{ color: accentColor }}>
                      {doc.business.website}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-3 text-[11px] leading-relaxed text-zinc-500">
                {doc.business?.address && <p className="whitespace-pre-line">{doc.business.address}</p>}
                <p className="mt-0.5">
                  {[doc.business?.email, doc.business?.phone].filter(Boolean).join(' · ')}
                </p>
                {doc.business?.taxId && <p className="text-zinc-400 mt-0.5">{doc.business.taxId}</p>}
              </div>
            </div>

            <div className="text-right shrink-0">
              <p
                className="text-[10.5px] font-bold uppercase tracking-[0.2em]"
                style={{ color: accentColor }}
              >
                Official {typeMeta.label}
              </p>
              <p className="mt-1 font-display text-[22px] font-bold tracking-tight text-zinc-900 tabular-nums">
                {doc.docNumber || 'DRAFT'}
              </p>
              <div className="mt-2 flex justify-end">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded text-[9.5px] font-bold uppercase tracking-wider border ${statusMeta.printClass}`}
                >
                  {statusMeta.label}
                </span>
              </div>
            </div>
          </header>

          {/* Structured Client + Summary Panel */}
          <section
            className="grid grid-cols-12 gap-6 rounded-lg p-5 mb-7 border"
            style={{ backgroundColor: tintBg, borderColor: tintBorder }}
          >
            <div className="col-span-6 pr-4 border-r border-zinc-200/80">
              <p
                className="text-[9.5px] font-bold uppercase tracking-[0.14em] mb-1.5"
                style={{ color: accentColor }}
              >
                Billed To
              </p>
              <p className="text-[14px] font-bold text-zinc-900">
                {doc.client?.company || doc.client?.name || 'Client Name'}
              </p>
              {doc.client?.company && doc.client?.name && (
                <p className="text-[11.5px] text-zinc-600 mt-0.5">{doc.client.name}</p>
              )}
              {doc.client?.address && (
                <p className="text-[11px] leading-relaxed text-zinc-500 mt-1 whitespace-pre-line">
                  {doc.client.address}
                </p>
              )}
              <p className="text-[11px] text-zinc-500 mt-1">
                {[doc.client?.email, doc.client?.phone].filter(Boolean).join(' · ')}
              </p>
            </div>

            <div className="col-span-6 grid grid-cols-2 gap-y-3 gap-x-4 content-start">
              <div>
                <p className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-zinc-400">
                  Issue Date
                </p>
                <p className="text-[12px] font-semibold text-zinc-800 mt-0.5 tabular-nums">
                  {formatDate(doc.issueDate)}
                </p>
              </div>
              <div>
                <p className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-zinc-400">
                  {typeMeta.dueLabel}
                </p>
                <p className="text-[12px] font-semibold text-zinc-800 mt-0.5 tabular-nums">
                  {formatDate(doc.dueDate)}
                </p>
              </div>
              <div>
                <p className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-zinc-400">
                  Project Ref
                </p>
                <p className="text-[11.5px] font-medium text-zinc-700 mt-0.5 truncate">
                  {doc.title || '—'}
                </p>
              </div>
              <div>
                <p className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-zinc-400">
                  {doc.status === 'paid' ? 'Amount Paid' : 'Amount Due'}
                </p>
                <p
                  className="text-[14px] font-bold mt-0.5 tabular-nums"
                  style={{ color: accentColor }}
                >
                  {fmt(totals.total)}
                </p>
              </div>
            </div>
          </section>

          {/* Items Table */}
          <section>
            <table className="w-full border-collapse text-left">
              <thead>
                <tr style={{ backgroundColor: accentColor }}>
                  <th className="py-2.5 px-3.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white rounded-tl-md w-[52%]">
                    Item &amp; Description
                  </th>
                  <th className="py-2.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white text-right w-[10%]">
                    Qty
                  </th>
                  <th className="py-2.5 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-white text-right w-[19%]">
                    Unit Price
                  </th>
                  <th className="py-2.5 px-3.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white text-right rounded-tr-md w-[19%]">
                    Line Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr className="border-b border-zinc-200">
                    <td colSpan={4} className="py-8 text-center text-[12px] text-zinc-400 italic">
                      Add line items in the editor to populate this document.
                    </td>
                  </tr>
                ) : (
                  items.map((item, idx) => {
                    const qty = Math.max(0, Number(item.quantity) || 0);
                    const price = Math.max(0, Number(item.unitPrice) || 0);
                    return (
                      <tr
                        key={item.id}
                        className={`border-b border-zinc-200/80 ${idx % 2 === 1 ? 'bg-zinc-50/80' : 'bg-white'}`}
                      >
                        <td className="py-3 px-3.5 align-top">
                          <p className="text-[12.5px] font-semibold text-zinc-900">
                            {item.description || 'Untitled Item'}
                          </p>
                          {item.detail && (
                            <p className="mt-0.5 text-[10.5px] text-zinc-500 leading-relaxed">
                              {item.detail}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-2.5 align-top text-right text-[12px] text-zinc-700 tabular-nums">
                          {qty}
                        </td>
                        <td className="py-3 px-3 align-top text-right text-[12px] text-zinc-700 tabular-nums whitespace-nowrap">
                          {fmt(price)}
                        </td>
                        <td className="py-3 px-3.5 align-top text-right text-[12.5px] font-semibold text-zinc-900 tabular-nums whitespace-nowrap">
                          {fmt(qty * price)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </section>

          {/* Bottom Summary + Terms */}
          <section className="mt-7 grid grid-cols-12 gap-8 items-start print-avoid-break">
            <div className="col-span-7 space-y-5">
              {doc.business?.paymentDetails?.trim() && (
                <div className="rounded-md border border-zinc-200 p-4 bg-zinc-50/60">
                  <p
                    className="text-[9.5px] font-bold uppercase tracking-[0.14em] mb-1.5"
                    style={{ color: accentColor }}
                  >
                    Remittance &amp; Payment Instructions
                  </p>
                  <p className="text-[11px] leading-relaxed text-zinc-600 whitespace-pre-line">
                    {doc.business.paymentDetails}
                  </p>
                </div>
              )}
              {doc.notes?.trim() && (
                <div>
                  <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-zinc-400 mb-1">
                    Terms &amp; Conditions
                  </p>
                  <p className="text-[11px] leading-relaxed text-zinc-600 whitespace-pre-line">
                    {doc.notes}
                  </p>
                </div>
              )}
            </div>

            <div className="col-span-5">
              <div className="rounded-md border border-zinc-200 overflow-hidden">
                <div className="p-4 space-y-2.5 text-[12px]">
                  <div className="flex justify-between text-zinc-600">
                    <span>Subtotal</span>
                    <span className="font-medium text-zinc-900 tabular-nums">{fmt(totals.subtotal)}</span>
                  </div>
                  {totals.discountPercent > 0 && (
                    <div className="flex justify-between text-zinc-600">
                      <span>Discount ({totals.discountPercent}%)</span>
                      <span className="font-medium text-emerald-700 tabular-nums">
                        −{fmt(totals.discountAmount)}
                      </span>
                    </div>
                  )}
                  {totals.taxPercent > 0 && (
                    <div className="flex justify-between text-zinc-600">
                      <span>Tax ({totals.taxPercent}%)</span>
                      <span className="font-medium text-zinc-900 tabular-nums">{fmt(totals.taxAmount)}</span>
                    </div>
                  )}
                </div>
                <div
                  className="px-4 py-3.5 flex justify-between items-center text-white"
                  style={{ backgroundColor: accentColor }}
                >
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] opacity-90">
                    {doc.status === 'paid' ? 'Total Paid' : 'Grand Total'}
                  </span>
                  <span className="font-display text-[17px] font-bold tabular-nums">
                    {fmt(totals.total)}
                  </span>
                </div>
              </div>

              {/* Signature block */}
              <div className="mt-8 pt-6 border-b border-zinc-300" />
              <p className="mt-1.5 text-[10px] text-zinc-400">
                Authorized Signature · {doc.business?.name || 'QuoteFlow'}
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Footer */}
      <footer className="px-[15mm] py-4 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between text-[10px] text-zinc-500 print-avoid-break">
        <span>
          {doc.business?.name || 'QuoteFlow'} · {doc.business?.email || ''}
        </span>
        {showWatermark ? (
          <span className="font-medium text-zinc-400">Created with QuoteFlow</span>
        ) : (
          <span>
            {typeMeta.label} {doc.docNumber} · Page 1
          </span>
        )}
      </footer>
    </div>
  );
}
