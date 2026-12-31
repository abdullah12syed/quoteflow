import { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  Copy,
  Crown,
  Download,
  FilePlus2,
  FileText,
  Pencil,
  Search,
  Share2,
  Trash2,
} from 'lucide-react';
import {
  DOCUMENT_TYPES,
  FREE_DOCUMENT_LIMIT,
  STATUS_LIST,
} from '../../types/constants.js';
import { calculateTotals, formatDate, formatMoney, isDocPastDue } from '../../lib/format.js';
import KpiBar from './KpiBar.jsx';
import { StatusBadge, TypePill } from '../ui/Badge.jsx';

const STATUS_TABS = [{ id: 'all', label: 'All' }, ...STATUS_LIST];

export default function Dashboard({
  documents,
  settings,
  isPro,
  onCreateNew,
  onEdit,
  onDuplicate,
  onConvertToInvoice,
  onStatusChange,
  onDelete,
  onDownloadPdf,
  onShare,
  onOpenUpgrade,
  onClearSampleData,
  isGuest,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const sampleIds = useMemo(() => new Set(['doc_seed_paid', 'doc_seed_sent', 'doc_seed_draft']), []);
  const hasSampleDocs = useMemo(
    () => documents.some((d) => Boolean(d.isSample) || sampleIds.has(d.id)),
    [documents, sampleIds]
  );

  const statusCounts = useMemo(() => {
    const counts = { all: documents.length, draft: 0, sent: 0, paid: 0, overdue: 0 };
    documents.forEach((doc) => {
      if (counts[doc.status] !== undefined) counts[doc.status] += 1;
    });
    return counts;
  }, [documents]);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents
      .filter((doc) => {
        if (statusFilter !== 'all' && doc.status !== statusFilter) return false;
        if (typeFilter !== 'all' && doc.type !== typeFilter) return false;
        if (!q) return true;
        const haystack = [
          doc.docNumber,
          doc.title,
          doc.client?.name,
          doc.client?.company,
          doc.client?.email,
          doc.currency,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => String(b.updatedAt || b.issueDate || '').localeCompare(String(a.updatedAt || a.issueDate || '')));
  }, [documents, search, statusFilter, typeFilter]);

  const atFreeLimit = !isPro && documents.length >= FREE_DOCUMENT_LIMIT;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-7 space-y-6 animate-qf-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-zinc-900">
            Documents
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            {isGuest
              ? 'Manage proposals, estimates, and invoices — saved locally in Guest Mode.'
              : 'Manage proposals, estimates, and invoices — synced to your cloud account.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {hasSampleDocs && (
            <button
              type="button"
              onClick={onClearSampleData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-xs font-semibold text-zinc-600 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Sample Data
            </button>
          )}
          {!isPro && (
            <button
              type="button"
              onClick={() =>
                onOpenUpgrade(
                  `You are using ${documents.length} of ${FREE_DOCUMENT_LIMIT} free saved documents. Upgrade to Pro for unlimited documents.`
                )
              }
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                atFreeLimit
                  ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                  : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300'
              }`}
            >
              <Crown className="w-3.5 h-3.5 text-amber-500" />
              <span className="tabular-nums">
                {documents.length} / {FREE_DOCUMENT_LIMIT} free docs
              </span>
              {atFreeLimit && <span className="underline">Upgrade</span>}
            </button>
          )}
        </div>
      </div>

      {/* KPI Bar */}
      <KpiBar documents={documents} defaultCurrency={settings.defaultCurrency} />

      {/* Filters & Toolbar */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="p-4 border-b border-zinc-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Status Pills */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-zinc-900 text-white shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${
                      active ? 'bg-white/20 text-white' : 'bg-zinc-100 text-zinc-500'
                    }`}
                  >
                    {statusCounts[tab.id] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & Type Filter */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search client, title, or #..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-zinc-200 bg-zinc-50/70 focus:bg-white text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 transition-all"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 focus:outline-none focus:border-zinc-900 transition-all"
              aria-label="Filter by document type"
            >
              <option value="all">All Types</option>
              <option value="quote">Quotes</option>
              <option value="estimate">Estimates</option>
              <option value="invoice">Invoices</option>
            </select>
          </div>
        </div>

        {/* Document List / Table */}
        {filteredDocs.length === 0 ? (
          <div className="py-16 px-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center mx-auto mb-3">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-zinc-900">
              {documents.length === 0 ? 'No documents yet' : 'No matching documents'}
            </h3>
            <p className="mt-1 text-xs text-zinc-500 max-w-xs mx-auto">
              {documents.length === 0
                ? 'Create your first quote, estimate, or invoice in seconds.'
                : 'Try adjusting your search query or clearing the active status filter.'}
            </p>
            <div className="mt-4">
              {documents.length === 0 ? (
                <button
                  type="button"
                  onClick={onCreateNew}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  Create Document
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                    setTypeFilter('all');
                  }}
                  className="px-3.5 py-1.5 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-100 bg-zinc-50/60 text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500">
                    <th className="py-3 pl-5 pr-3">Document</th>
                    <th className="py-3 px-3">Client</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Dates</th>
                    <th className="py-3 px-3 text-right">Total</th>
                    <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredDocs.map((doc) => {
                    const totals = calculateTotals(doc);
                    const typeMeta = DOCUMENT_TYPES[doc.type] || DOCUMENT_TYPES.quote;
                    const pastDue = isDocPastDue(doc);
                    return (
                      <tr
                        key={doc.id}
                        className="group hover:bg-zinc-50/80 transition-colors"
                      >
                        <td className="py-3.5 pl-5 pr-3 align-middle">
                          <button
                            type="button"
                            onClick={() => onEdit(doc.id)}
                            className="text-left group/link cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-display font-bold text-sm text-zinc-900 group-hover/link:underline tabular-nums">
                                {doc.docNumber}
                              </span>
                              <TypePill type={doc.type} />
                            </div>
                            <p className="mt-0.5 text-xs text-zinc-500 truncate max-w-[260px]">
                              {doc.title || 'Untitled project'}
                            </p>
                          </button>
                        </td>

                        <td className="py-3.5 px-3 align-middle">
                          <p className="text-sm font-medium text-zinc-900">
                            {doc.client?.company || doc.client?.name || 'No client'}
                          </p>
                          {doc.client?.company && doc.client?.name && (
                            <p className="text-xs text-zinc-500">{doc.client.name}</p>
                          )}
                        </td>

                        <td className="py-3.5 px-3 align-middle">
                          <div className="inline-flex items-center gap-2">
                            <div className="relative inline-flex items-center">
                              <StatusBadge status={doc.status} />
                              <select
                                value={doc.status}
                                onChange={(e) => onStatusChange(doc.id, e.target.value)}
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                title="Click to change status"
                                aria-label={`Status for ${doc.docNumber}`}
                              >
                                {STATUS_LIST.map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {s.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            {pastDue && doc.status !== 'overdue' && (
                              <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                                Past due
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-3.5 px-3 align-middle text-xs text-zinc-600 tabular-nums">
                          <p>{formatDate(doc.issueDate)}</p>
                          <p className="text-zinc-400">
                            {typeMeta.dueLabel}: {formatDate(doc.dueDate)}
                          </p>
                        </td>

                        <td className="py-3.5 px-3 align-middle text-right">
                          <p className="font-display font-bold text-sm text-zinc-900 tabular-nums">
                            {formatMoney(totals.total, doc.currency)}
                          </p>
                          <p className="text-[11px] text-zinc-400">{doc.currency}</p>
                        </td>

                        <td className="py-3.5 pl-3 pr-5 align-middle">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => onEdit(doc.id)}
                              className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/70 transition-colors cursor-pointer"
                              title="Edit in Builder"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>

                            {(doc.type === 'quote' || doc.type === 'estimate') && (
                              <button
                                type="button"
                                onClick={() => onConvertToInvoice(doc)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors cursor-pointer"
                                title="Convert to Invoice in one click"
                              >
                                <ArrowRightLeft className="w-3.5 h-3.5" />
                                <span className="hidden xl:inline">Invoice</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => onDownloadPdf(doc)}
                              className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/70 transition-colors cursor-pointer"
                              title="Download PDF"
                            >
                              <Download className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => onShare(doc)}
                              className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/70 transition-colors cursor-pointer"
                              title="Share via WhatsApp or Email"
                            >
                              <Share2 className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => onDuplicate(doc)}
                              className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/70 transition-colors cursor-pointer"
                              title="Duplicate"
                            >
                              <Copy className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => onDelete(doc)}
                              className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-zinc-100">
              {filteredDocs.map((doc) => {
                const totals = calculateTotals(doc);
                return (
                  <div key={doc.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onEdit(doc.id)}
                        className="text-left min-w-0 cursor-pointer"
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display font-bold text-sm text-zinc-900 tabular-nums">
                            {doc.docNumber}
                          </span>
                          <TypePill type={doc.type} />
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-zinc-700 truncate">
                          {doc.client?.company || doc.client?.name || 'No client'}
                        </p>
                        <p className="text-xs text-zinc-500 truncate">{doc.title || 'Untitled'}</p>
                      </button>

                      <div className="text-right shrink-0">
                        <p className="font-display font-bold text-sm text-zinc-900 tabular-nums">
                          {formatMoney(totals.total, doc.currency)}
                        </p>
                        <div className="mt-1 relative inline-flex">
                          <StatusBadge status={doc.status} />
                          <select
                            value={doc.status}
                            onChange={(e) => onStatusChange(doc.id, e.target.value)}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          >
                            {STATUS_LIST.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-100">
                      <span className="text-[11px] text-zinc-400 tabular-nums">
                        Issued {formatDate(doc.issueDate)}
                      </span>
                      <div className="flex items-center gap-1">
                        {(doc.type === 'quote' || doc.type === 'estimate') && (
                          <button
                            type="button"
                            onClick={() => onConvertToInvoice(doc)}
                            className="px-2 py-1 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700 cursor-pointer"
                          >
                            → Invoice
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onEdit(doc.id)}
                          className="p-1.5 rounded-md text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                          aria-label="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDownloadPdf(doc)}
                          className="p-1.5 rounded-md text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                          aria-label="Download PDF"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onShare(doc)}
                          className="p-1.5 rounded-md text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                          aria-label="Share"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(doc)}
                          className="p-1.5 rounded-md text-zinc-400 hover:text-rose-600 cursor-pointer"
                          aria-label="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
