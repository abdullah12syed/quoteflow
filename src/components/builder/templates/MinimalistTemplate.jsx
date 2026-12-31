import { DOCUMENT_STATUSES, DOCUMENT_TYPES } from '../../../types/constants.js';
import { calculateTotals, formatDate, formatMoney, getInitials } from '../../../lib/format.js';

export default function MinimalistTemplate({ doc, accentColor = '#18181b', showWatermark = false }) {
  const typeMeta = DOCUMENT_TYPES[doc.type] || DOCUMENT_TYPES.quote;
  const statusMeta = DOCUMENT_STATUSES[doc.status] || DOCUMENT_STATUSES.draft;
  const totals = calculateTotals(doc);
  const fmt = (val) => formatMoney(val, doc.currency);
  const items = doc.items || [];

  return (
    <div className="a4-sheet flex flex-col justify-between px-[16mm] py-[15mm] text-zinc-900">
      <div>
        {/* Header */}
        <header className="flex items-start justify-between gap-8 pb-8 border-b border-zinc-200">
          <div className="flex items-start gap-4 min-w-0">
            {doc.business?.logo ? (
              <img
                src={doc.business.logo}
                alt={doc.business.name || 'Logo'}
                className="w-12 h-12 rounded-lg object-contain border border-zinc-200 bg-white p-1 shrink-0"
              />
            ) : (
              <div
                className="w-11 h-11 rounded-lg flex items-center justify-center text-white font-display font-bold text-sm tracking-tight shrink-0"
                style={{ backgroundColor: accentColor }}
              >
                {getInitials(doc.business?.name)}
              </div>
            )}
            <div className="min-w-0">
              <h1 className="font-display text-lg font-bold tracking-tight text-zinc-900 leading-tight">
                {doc.business?.name || 'Your Business'}
              </h1>
              {doc.business?.address && (
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-500 whitespace-pre-line">
                  {doc.business.address}
                </p>
              )}
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-zinc-500">
                {doc.business?.email && <span>{doc.business.email}</span>}
                {doc.business?.phone && <span>{doc.business.phone}</span>}
                {doc.business?.website && <span>{doc.business.website}</span>}
              </div>
              {doc.business?.taxId && (
                <p className="mt-0.5 text-[10.5px] text-zinc-400">{doc.business.taxId}</p>
              )}
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="flex items-center justify-end gap-2">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-semibold uppercase tracking-wider border ${statusMeta.printClass}`}
              >
                {statusMeta.label}
              </span>
            </div>
            <h2
              className="mt-2 font-display text-[28px] font-bold tracking-tight uppercase leading-none"
              style={{ color: accentColor }}
            >
              {typeMeta.label}
            </h2>
            <p className="mt-1.5 text-[12px] font-semibold text-zinc-600 tabular-nums">
              #{doc.docNumber || 'DRAFT'}
            </p>
          </div>
        </header>

        {/* Title & Metadata Grid */}
        <section className="grid grid-cols-12 gap-6 py-7 border-b border-zinc-100">
          <div className="col-span-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-400 mb-2">
              Prepared For
            </p>
            <p className="text-[13.5px] font-semibold text-zinc-900">
              {doc.client?.company || doc.client?.name || 'Client Name'}
            </p>
            {doc.client?.company && doc.client?.name && (
              <p className="text-[12px] text-zinc-600 mt-0.5">Attn: {doc.client.name}</p>
            )}
            {doc.client?.address && (
              <p className="text-[11px] leading-relaxed text-zinc-500 mt-1 whitespace-pre-line">
                {doc.client.address}
              </p>
            )}
            <div className="mt-1 flex flex-col gap-0.5 text-[11px] text-zinc-500">
              {doc.client?.email && <span>{doc.client.email}</span>}
              {doc.client?.phone && <span>{doc.client.phone}</span>}
            </div>
          </div>

          <div className="col-span-6 flex flex-col items-end justify-between">
            <div className="w-full max-w-[230px] space-y-2">
              {doc.title && (
                <div className="flex justify-between gap-4 text-[11.5px] pb-2 border-b border-zinc-100">
                  <span className="text-zinc-400">Project</span>
                  <span className="font-medium text-zinc-800 text-right">{doc.title}</span>
                </div>
              )}
              <div className="flex justify-between gap-4 text-[11.5px]">
                <span className="text-zinc-400">Issue Date</span>
                <span className="font-medium text-zinc-800 tabular-nums">{formatDate(doc.issueDate)}</span>
              </div>
              <div className="flex justify-between gap-4 text-[11.5px]">
                <span className="text-zinc-400">{typeMeta.dueLabel}</span>
                <span className="font-medium text-zinc-800 tabular-nums">{formatDate(doc.dueDate)}</span>
              </div>
              <div className="flex justify-between gap-4 text-[11.5px]">
                <span className="text-zinc-400">Currency</span>
                <span className="font-medium text-zinc-800">{doc.currency}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Line Items Table */}
        <section className="mt-7">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-zinc-900/15">
                <th className="py-2.5 pr-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500 w-[52%]">
                  Description
                </th>
                <th className="py-2.5 px-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500 text-right w-[12%]">
                  Qty
                </th>
                <th className="py-2.5 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500 text-right w-[18%]">
                  Rate
                </th>
                <th className="py-2.5 pl-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500 text-right w-[18%]">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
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
                        <p className="text-[12.5px] font-medium text-zinc-900 leading-snug">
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
                      <td className="py-3.5 pl-3 align-top text-right text-[12.5px] font-medium text-zinc-900 tabular-nums whitespace-nowrap">
                        {fmt(qty * price)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </section>

        {/* Totals */}
        <section className="mt-6 flex justify-end print-avoid-break">
          <div className="w-[260px] space-y-2 pt-4 border-t border-zinc-200">
            <div className="flex justify-between text-[12px] text-zinc-600">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium text-zinc-800">{fmt(totals.subtotal)}</span>
            </div>
            {totals.discountPercent > 0 && (
              <div className="flex justify-between text-[12px] text-zinc-600">
                <span>Discount ({totals.discountPercent}%)</span>
                <span className="tabular-nums text-emerald-700">−{fmt(totals.discountAmount)}</span>
              </div>
            )}
            {totals.taxPercent > 0 && (
              <div className="flex justify-between text-[12px] text-zinc-600">
                <span>Tax ({totals.taxPercent}%)</span>
                <span className="tabular-nums text-zinc-800">{fmt(totals.taxAmount)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-3 mt-2 border-t border-zinc-900">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-zinc-500">
                {doc.status === 'paid' ? 'Total Paid' : 'Total Due'}
              </span>
              <span
                className="font-display text-[20px] font-bold tracking-tight tabular-nums"
                style={{ color: accentColor }}
              >
                {fmt(totals.total)}
              </span>
            </div>
          </div>
        </section>

        {/* Notes & Payment Info */}
        {(doc.notes?.trim() || doc.business?.paymentDetails?.trim()) && (
          <section className="mt-10 pt-6 border-t border-zinc-200 grid grid-cols-12 gap-8 print-avoid-break">
            {doc.notes?.trim() && (
              <div className={doc.business?.paymentDetails?.trim() ? 'col-span-7' : 'col-span-12'}>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-400 mb-1.5">
                  Notes &amp; Terms
                </p>
                <p className="text-[11px] leading-relaxed text-zinc-600 whitespace-pre-line">
                  {doc.notes}
                </p>
              </div>
            )}
            {doc.business?.paymentDetails?.trim() && (
              <div className={doc.notes?.trim() ? 'col-span-5' : 'col-span-12'}>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-400 mb-1.5">
                  Payment Details
                </p>
                <p className="text-[11px] leading-relaxed text-zinc-600 whitespace-pre-line">
                  {doc.business.paymentDetails}
                </p>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-10 pt-4 border-t border-zinc-100 flex items-center justify-between text-[10px] text-zinc-400 print-avoid-break">
        <span>
          {doc.business?.name || 'QuoteFlow'} · {typeMeta.label} #{doc.docNumber}
        </span>
        {showWatermark ? (
          <span className="font-medium text-zinc-400">Created with QuoteFlow</span>
        ) : (
          <span>Thank you for your business.</span>
        )}
      </footer>
    </div>
  );
}
