import { useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Cloud,
  Crown,
  Download,
  ExternalLink,
  ImagePlus,
  KeyRound,
  Loader2,
  LogOut,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ACCENT_PRESETS,
  CURRENCY_LIST,
  FREE_DOCUMENT_LIMIT,
  TEMPLATE_LIST,
} from '../../types/constants.js';
import { maskLicenseKey, openCheckout, verifyLicenseKey } from '../../lib/billing.js';

const inputClass =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 transition-all';

const labelClass = 'block text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 mb-1.5';

export default function SettingsView({
  settings,
  docCount,
  user,
  onOpenAuth,
  onSignOut,
  onUpdateSettings,
  onActivateLicense,
  onExportJson,
  onImportJson,
  onResetDemoData,
  onOpenUpgrade,
  onNotify,
}) {
  const logoInputRef = useRef(null);
  const importInputRef = useRef(null);
  const isPro = settings.plan === 'pro';

  const [licenseInput, setLicenseInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [licenseMsg, setLicenseMsg] = useState({ tone: '', text: '' });

  const updateBusiness = (patch) => {
    onUpdateSettings({
      ...settings,
      business: { ...settings.business, ...patch },
    });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify?.('Please upload a PNG, JPG, SVG, or WebP image.', 'error');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      onNotify?.('Logo must be under 1.5 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateBusiness({ logo: String(reader.result || '') });
      onNotify?.('Default logo saved', 'success');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onImportJson(String(reader.result || ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleVerifyLicense = async (e) => {
    e.preventDefault();
    setLicenseMsg({ tone: '', text: '' });
    setVerifying(true);
    try {
      const result = await verifyLicenseKey(licenseInput, { email: user?.email || '' });
      if (!result.valid) {
        setLicenseMsg({ tone: 'error', text: result.message });
      } else {
        setLicenseMsg({ tone: 'success', text: result.message });
        await onActivateLicense?.({
          licenseKey: result.licenseKey,
          planType: result.planType || 'lifetime',
        });
        setLicenseInput('');
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleUpgradeClick = () => {
    const result = openCheckout('lifetime');
    if (!result.ok) {
      onOpenUpgrade?.(result.error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-7 space-y-6 animate-qf-in pb-16">
      <div>
        <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-zinc-900">
          Settings
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Manage your QuoteFlow plan, cloud sync account, business profile, and backups.
        </p>
      </div>

      {/* Account & Cloud Sync Card */}
      <section className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                user ? 'bg-emerald-50 text-emerald-600' : 'bg-zinc-100 text-zinc-500'
              }`}
            >
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-zinc-900">
                {user ? 'Cloud Sync Active' : 'Guest Mode (Local Browser Storage)'}
              </h2>
              <p className="mt-0.5 text-sm text-zinc-500">
                {user
                  ? `Signed in as ${user.email}. Your documents, clients, and settings sync automatically.`
                  : 'Sign in with email or Google to back up and sync your documents across devices.'}
              </p>
            </div>
          </div>

          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700 cursor-pointer shrink-0 self-start"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold cursor-pointer shrink-0 self-start"
            >
              <Cloud className="w-3.5 h-3.5" />
              Sign In / Create Account
            </button>
          )}
        </div>
      </section>

      {/* Subscription & License Key Card */}
      <section className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Crown className={`w-5 h-5 ${isPro ? 'text-amber-500' : 'text-zinc-400'}`} />
              <h2 className="font-display text-lg font-bold text-zinc-900">
                {isPro ? 'QuoteFlow Pro — Active' : 'QuoteFlow Free Plan'}
              </h2>
            </div>
            <p className="mt-1 text-sm text-zinc-500">
              {isPro
                ? `All templates, custom brand colors, unlimited documents, and watermark-free PDFs are unlocked${
                    settings.planType === 'monthly' ? ' (Monthly)' : ' (Lifetime)'
                  }.`
                : `Using ${docCount} of ${FREE_DOCUMENT_LIMIT} free documents. Upgrade for $7/mo or $29 lifetime.`}
            </p>
          </div>

          {!isPro && (
            <button
              type="button"
              onClick={handleUpgradeClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 self-start"
            >
              <Crown className="w-3.5 h-3.5 text-amber-300" />
              Upgrade to Pro
              <ExternalLink className="w-3 h-3 opacity-75" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            className={`rounded-xl border p-4 ${
              !isPro ? 'border-zinc-900 bg-zinc-50/70' : 'border-zinc-200 opacity-75'
            }`}
          >
            <p className="text-sm font-bold text-zinc-900">Free — $0</p>
            <ul className="mt-2.5 space-y-1.5 text-xs text-zinc-600">
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-zinc-400" />
                Up to {FREE_DOCUMENT_LIMIT} saved documents
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-zinc-400" />
                Minimalist A4 template + PDF watermark
              </li>
            </ul>
          </div>

          <div
            className={`rounded-xl border p-4 ${
              isPro ? 'border-amber-400 bg-amber-50/50' : 'border-zinc-200'
            }`}
          >
            <p className="text-sm font-bold text-zinc-900 flex items-center gap-1.5">
              Pro — $7/mo or $29 lifetime
              <Crown className="w-3.5 h-3.5 text-amber-500" />
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs text-zinc-700">
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Unlimited docs &amp; watermark-free PDFs
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Executive, Bold Modern &amp; brand accent colors
              </li>
            </ul>
          </div>
        </div>

        {/* License Key Input */}
        <div className="pt-4 border-t border-zinc-100">
          {isPro && settings.licenseKey ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-800">
              <span className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                License active:{' '}
                <code className="font-mono font-semibold">{maskLicenseKey(settings.licenseKey)}</code>
              </span>
              <span className="uppercase tracking-wider font-bold text-[10.5px] text-emerald-700">
                {settings.planType || 'Pro'}
              </span>
            </div>
          ) : (
            <form onSubmit={handleVerifyLicense} className="space-y-2.5">
              <label
                htmlFor="settings-license-key"
                className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700"
              >
                <KeyRound className="w-3.5 h-3.5 text-zinc-500" />
                Already bought Pro? Enter License Key
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="settings-license-key"
                  type="text"
                  value={licenseInput}
                  onChange={(e) => setLicenseInput(e.target.value)}
                  placeholder="QF-LIFE-XXXX-XXXX"
                  className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-mono text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                />
                <button
                  type="submit"
                  disabled={verifying || !licenseInput.trim()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 disabled:opacity-45 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  {verifying && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Activate License
                </button>
              </div>
              {licenseMsg.text && (
                <p
                  className={`text-xs rounded-lg px-3 py-2 flex items-start gap-1.5 border ${
                    licenseMsg.tone === 'success'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {licenseMsg.tone === 'success' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  )}
                  <span>{licenseMsg.text}</span>
                </p>
              )}
            </form>
          )}
        </div>
      </section>

      {/* Default Business Profile */}
      <section className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-5">
        <div>
          <h2 className="font-display text-lg font-bold text-zinc-900">Default Business Profile</h2>
          <p className="mt-1 text-sm text-zinc-500">
            Pre-fills your company details and logo whenever you create a new document.
          </p>
        </div>

        <div className="flex items-center gap-4">
          {settings.business?.logo ? (
            <div className="relative">
              <img
                src={settings.business.logo}
                alt="Default business logo"
                className="w-16 h-16 rounded-xl object-contain border border-zinc-200 bg-white p-1"
              />
              <button
                type="button"
                onClick={() => updateBusiness({ logo: '' })}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center hover:bg-rose-600 cursor-pointer"
                title="Remove logo"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="w-16 h-16 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 hover:bg-zinc-100 flex flex-col items-center justify-center text-zinc-500 cursor-pointer shrink-0"
            >
              <ImagePlus className="w-5 h-5" />
              <span className="text-[10px] font-medium mt-0.5">Logo</span>
            </button>
          )}
          <div>
            <p className="text-sm font-semibold text-zinc-900">Company Logo</p>
            <p className="text-xs text-zinc-500">Recommended square or horizontal PNG/SVG (max 1.5 MB)</p>
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="mt-1 text-xs font-semibold text-zinc-900 underline underline-offset-2 cursor-pointer"
            >
              {settings.business?.logo ? 'Change logo' : 'Upload logo'}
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Business Name</label>
            <input
              type="text"
              className={inputClass}
              value={settings.business?.name || ''}
              onChange={(e) => updateBusiness({ name: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input
              type="email"
              className={inputClass}
              value={settings.business?.email || ''}
              onChange={(e) => updateBusiness({ email: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Phone</label>
            <input
              type="text"
              className={inputClass}
              value={settings.business?.phone || ''}
              onChange={(e) => updateBusiness({ phone: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Website</label>
            <input
              type="text"
              className={inputClass}
              value={settings.business?.website || ''}
              onChange={(e) => updateBusiness({ website: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Tax ID / Registration</label>
            <input
              type="text"
              className={inputClass}
              value={settings.business?.taxId || ''}
              onChange={(e) => updateBusiness({ taxId: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Business Address</label>
            <textarea
              rows={2}
              className={inputClass}
              value={settings.business?.address || ''}
              onChange={(e) => updateBusiness({ address: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Default Payment / Bank Instructions</label>
            <textarea
              rows={2}
              className={inputClass}
              value={settings.business?.paymentDetails || ''}
              onChange={(e) => updateBusiness({ paymentDetails: e.target.value })}
            />
          </div>
        </div>
      </section>

      {/* Document Defaults */}
      <section className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-zinc-900">Document Defaults</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Applied automatically to newly created quotes, estimates, and invoices.
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 text-xs text-emerald-600 font-medium">
            <Save className="w-3.5 h-3.5" />
            Auto-saved
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Default Currency</label>
            <select
              className={inputClass}
              value={settings.defaultCurrency}
              onChange={(e) => onUpdateSettings({ ...settings, defaultCurrency: e.target.value })}
            >
              {CURRENCY_LIST.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Default Tax (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="any"
              className={`${inputClass} tabular-nums`}
              value={settings.defaultTaxPercent ?? 0}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  defaultTaxPercent: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                })
              }
            />
          </div>

          <div>
            <label className={labelClass}>Default Template</label>
            <select
              className={inputClass}
              value={settings.defaultTemplate}
              onChange={(e) => onUpdateSettings({ ...settings, defaultTemplate: e.target.value })}
            >
              {TEMPLATE_LIST.map((t) => (
                <option key={t.id} value={t.id} disabled={t.proOnly && !isPro}>
                  {t.name} {t.proOnly && !isPro ? '(Pro)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass}>Default Brand Accent Color</label>
          <div className="flex flex-wrap items-center gap-2">
            {ACCENT_PRESETS.map((preset) => {
              const locked = preset.proOnly && !isPro;
              const selected = (settings.brandColor || '#18181b').toLowerCase() === preset.hex.toLowerCase();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    if (locked) {
                      onOpenUpgrade?.(
                        'Custom brand accent colors are a QuoteFlow Pro feature. Upgrade to personalize every document.'
                      );
                    } else {
                      onUpdateSettings({ ...settings, brandColor: preset.hex });
                    }
                  }}
                  className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                    selected ? 'ring-2 ring-offset-2 ring-zinc-900 scale-105' : 'hover:scale-110'
                  } ${locked ? 'opacity-40' : ''}`}
                  style={{ backgroundColor: preset.hex }}
                  title={locked ? `${preset.name} (Pro only — click to upgrade)` : preset.name}
                />
              );
            })}
          </div>
        </div>

        <div>
          <label className={labelClass}>Default Terms &amp; Notes</label>
          <textarea
            rows={2}
            className={inputClass}
            value={settings.defaultTerms || ''}
            onChange={(e) => onUpdateSettings({ ...settings, defaultTerms: e.target.value })}
          />
        </div>
      </section>

      {/* Data Backup & Storage Info */}
      <section className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-zinc-900">Data &amp; Backup</h2>
          <p className="mt-1 text-sm text-zinc-500">
            {user
              ? 'Export a portable JSON snapshot of your cloud-synced workspace anytime.'
              : 'All Guest Mode records live in localStorage. Export a backup anytime or sign in to sync to Supabase.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-800 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON Backup
          </button>

          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-800 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Import Backup
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImportFile}
          />

          <button
            type="button"
            onClick={onResetDemoData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restore Sample Docs
          </button>
        </div>
      </section>
    </div>
  );
}
