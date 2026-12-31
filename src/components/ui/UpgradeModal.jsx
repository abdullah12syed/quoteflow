import { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Crown,
  ExternalLink,
  FileCheck2,
  Infinity as InfinityIcon,
  KeyRound,
  Loader2,
  Palette,
  Sparkles,
} from 'lucide-react';
import Modal from './Modal.jsx';
import { isCheckoutConfigured, openCheckout, verifyLicenseKey } from '../../lib/billing.js';

const PRO_FEATURES = [
  {
    icon: InfinityIcon,
    title: 'Unlimited saved documents',
    desc: 'Create unlimited proposals, estimates, and invoices (Free is limited to 3).',
  },
  {
    icon: FileCheck2,
    title: 'Watermark-free PDFs',
    desc: 'Remove the "Created with QuoteFlow" footer for spotless white-label exports.',
  },
  {
    icon: Sparkles,
    title: 'Executive & Bold Modern templates',
    desc: 'Unlock both agency-grade layouts tailored for high-ticket client proposals.',
  },
  {
    icon: Palette,
    title: 'Custom brand accent colors',
    desc: 'Match every quote and invoice to your exact studio palette or hex code.',
  },
];

export default function UpgradeModal({ open, reason, userEmail = '', onClose, onActivateLicense }) {
  const [billingPlan, setBillingPlan] = useState('lifetime'); // 'monthly' | 'lifetime'
  const [licenseKey, setLicenseKey] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ tone: '', text: '' });
  const [checkoutError, setCheckoutError] = useState('');

  const handleCheckout = () => {
    setCheckoutError('');
    const result = openCheckout(billingPlan);
    if (!result.ok) {
      setCheckoutError(result.error);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setStatusMsg({ tone: '', text: '' });
    setVerifying(true);
    try {
      const result = await verifyLicenseKey(licenseKey, { email: userEmail });
      if (!result.valid) {
        setStatusMsg({ tone: 'error', text: result.message });
      } else {
        setStatusMsg({ tone: 'success', text: result.message });
        await onActivateLicense?.({
          licenseKey: result.licenseKey,
          planType: result.planType || 'lifetime',
        });
        setLicenseKey('');
      }
    } finally {
      setVerifying(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-lg">
      <div className="relative overflow-hidden">
        {/* Header Band */}
        <div className="bg-zinc-950 text-white px-6 pt-6 pb-6 relative">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30">
            <Crown className="w-3.5 h-3.5" />
            QuoteFlow Pro
          </span>

          <h2 className="mt-4 font-display text-2xl font-bold tracking-tight">
            Unlock agency-grade billing
          </h2>
          <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed">
            {reason ||
              'Upgrade to QuoteFlow Pro to remove limits, brand every PDF, and unlock all premium templates.'}
          </p>

          {/* Plan Selector */}
          <div className="mt-4 inline-flex p-1 rounded-xl bg-zinc-900 border border-zinc-800">
            <button
              type="button"
              onClick={() => setBillingPlan('monthly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer tabular-nums ${
                billingPlan === 'monthly' ? 'bg-white text-zinc-900' : 'text-zinc-400 hover:text-white'
              }`}
            >
              $7 / month
            </button>
            <button
              type="button"
              onClick={() => setBillingPlan('lifetime')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer tabular-nums ${
                billingPlan === 'lifetime' ? 'bg-white text-zinc-900' : 'text-zinc-400 hover:text-white'
              }`}
            >
              $29 lifetime
            </button>
          </div>
        </div>

        {/* Feature List & Actions */}
        <div className="px-6 py-5 space-y-4">
          <div className="space-y-3">
            {PRO_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-100 text-zinc-800 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-900">{feat.title}</p>
                    <p className="text-xs text-zinc-500 leading-relaxed">{feat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-zinc-100 space-y-2">
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer"
            >
              <Crown className="w-4 h-4 text-amber-300" />
              {billingPlan === 'monthly' ? 'Upgrade to Pro — $7/mo' : 'Get Lifetime Pro — $29'}
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </button>

            {checkoutError && (
              <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 flex items-start gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{checkoutError}</span>
              </p>
            )}

            {!isCheckoutConfigured() && !checkoutError && (
              <p className="text-[11px] text-center text-zinc-400">
                Set <code className="text-zinc-600">VITE_CHECKOUT_URL</code> in <code className="text-zinc-600">.env</code> to connect checkout.
              </p>
            )}
          </div>

          {/* License Key Activation */}
          <form onSubmit={handleVerify} className="pt-4 border-t border-zinc-100 space-y-2.5">
            <label
              htmlFor="upgrade-license-key"
              className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700"
            >
              <KeyRound className="w-3.5 h-3.5 text-zinc-500" />
              Already bought Pro? Enter License Key
            </label>
            <div className="flex items-center gap-2">
              <input
                id="upgrade-license-key"
                type="text"
                value={licenseKey}
                onChange={(e) => setLicenseKey(e.target.value)}
                placeholder="QF-LIFE-XXXX-XXXX"
                className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50/70 focus:bg-white px-3 py-2 text-xs font-mono text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
              />
              <button
                type="submit"
                disabled={verifying || !licenseKey.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 disabled:opacity-45 text-xs font-semibold text-zinc-900 transition-colors cursor-pointer shrink-0"
              >
                {verifying && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Activate
              </button>
            </div>

            {statusMsg.text && (
              <p
                className={`text-[11px] rounded-lg px-3 py-2 flex items-start gap-1.5 border ${
                  statusMsg.tone === 'success'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {statusMsg.tone === 'success' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                )}
                <span>{statusMsg.text}</span>
              </p>
            )}
          </form>

          <button
            type="button"
            onClick={onClose}
            className="w-full px-4 py-1.5 rounded-xl text-xs font-medium text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
          >
            Maybe later — continue on Free Plan
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function ConfirmModal({ open, title, description, confirmLabel = 'Confirm', danger = false, onConfirm, onClose }) {
  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-md" title={title}>
      <div className="px-6 py-5">
        <p className="text-sm text-zinc-600 leading-relaxed">{description}</p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-sm font-semibold text-white transition-colors cursor-pointer ${
              danger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-zinc-900 hover:bg-zinc-800'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function PlanFeatureCheck({ label }) {
  return (
    <li className="flex items-center gap-2 text-sm text-zinc-700">
      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
      <span>{label}</span>
    </li>
  );
}
