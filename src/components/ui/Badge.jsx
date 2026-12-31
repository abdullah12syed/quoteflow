import { DOCUMENT_STATUSES, DOCUMENT_TYPES } from '../../types/constants.js';

export function StatusBadge({ status }) {
  const meta = DOCUMENT_STATUSES[status] || DOCUMENT_STATUSES.draft;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset ${meta.badgeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
      {meta.label}
    </span>
  );
}

export function TypePill({ type }) {
  const meta = DOCUMENT_TYPES[type] || DOCUMENT_TYPES.quote;
  const styles = {
    quote: 'bg-zinc-100 text-zinc-700',
    estimate: 'bg-amber-50 text-amber-800',
    invoice: 'bg-indigo-50 text-indigo-700',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wider ${
        styles[type] || styles.quote
      }`}
    >
      {meta.label}
    </span>
  );
}
