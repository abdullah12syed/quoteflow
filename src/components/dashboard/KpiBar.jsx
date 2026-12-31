import { useMemo, useState } from 'react';
import { Banknote, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import { calculateTotals, formatMoney } from '../../lib/format.js';

export default function KpiBar({ documents, defaultCurrency = 'USD' }) {
  const currenciesInDocs = useMemo(() => {
    const set = new Set();
    documents.forEach((d) => {
      if (d.currency) set.add(d.currency);
    });
    return Array.from(set);
  }, [documents]);

  const [selectedCurrency, setSelectedCurrency] = useState(null);
  const activeCurrency =
    selectedCurrency && currenciesInDocs.includes(selectedCurrency)
      ? selectedCurrency
      : currenciesInDocs.includes(defaultCurrency)
      ? defaultCurrency
      : currenciesInDocs[0] || defaultCurrency;

  const stats = useMemo(() => {
    let totalAll = 0;
    let totalAllCount = 0;
    let paid = 0;
    let paidCount = 0;
    let pending = 0;
    let pendingCount = 0;
    let overdue = 0;
    let overdueCount = 0;

    documents.forEach((doc) => {
      if (doc.currency !== activeCurrency) return;
      const amt = calculateTotals(doc).total;
      totalAll += amt;
      totalAllCount += 1;

      if (doc.status === 'paid') {
        paid += amt;
        paidCount += 1;
      } else if (doc.status === 'overdue') {
        pending += amt;
        pendingCount += 1;
        overdue += amt;
        overdueCount += 1;
      } else if (doc.status === 'sent' || doc.status === 'draft') {
        pending += amt;
        pendingCount += 1;
      }
    });

    const collectionRate = totalAll > 0 ? Math.round((paid / totalAll) * 100) : 0;

    return {
      totalAll,
      totalAllCount,
      paid,
      paidCount,
      pending,
      pendingCount,
      overdue,
      overdueCount,
      collectionRate,
    };
  }, [documents, activeCurrency]);

  const fmt = (val) => formatMoney(val, activeCurrency);

  const cards = [
    {
      label: 'Total Invoiced',
      value: fmt(stats.totalAll),
      sub: `${stats.totalAllCount} document${stats.totalAllCount === 1 ? '' : 's'} in ${activeCurrency}`,
      icon: Banknote,
      iconBg: 'bg-zinc-100 text-zinc-700',
    },
    {
      label: 'Paid',
      value: fmt(stats.paid),
      sub: `${stats.paidCount} settled · ${stats.collectionRate}% collected`,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Pending',
      value: fmt(stats.pending),
      sub:
        stats.overdueCount > 0
          ? `${stats.pendingCount} open (${stats.overdueCount} overdue)`
          : `${stats.pendingCount} awaiting payment`,
      icon: Clock,
      iconBg: stats.overdueCount > 0 ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600',
    },
  ];

  return (
    <div className="space-y-3">
      {currenciesInDocs.length > 1 && (
        <div className="flex items-center justify-end gap-1.5">
          <TrendingUp className="w-3.5 h-3.5 text-zinc-400" />
          <span className="text-[11px] font-medium text-zinc-500 mr-1">KPI Currency:</span>
          {currenciesInDocs.map((cur) => (
            <button
              key={cur}
              type="button"
              onClick={() => setSelectedCurrency(cur)}
              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                activeCurrency === cur
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              {cur}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-start justify-between gap-4 hover:border-zinc-300 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-zinc-400">
                  {card.label}
                </p>
                <p className="mt-2 font-display text-2xl sm:text-[26px] font-bold tracking-tight text-zinc-900 tabular-nums truncate">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-zinc-500">{card.sub}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
