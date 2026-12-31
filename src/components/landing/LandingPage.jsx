import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowRightLeft,
  Check,
  Crown,
  FileDown,
  Globe2,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import { isCheckoutConfigured, openCheckout } from '../../lib/billing.js';

function HeroInvoicePreview() {
  return (
    <div className="relative mx-auto w-full max-w-[490px]">
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-3xl bg-gradient-to-tr from-zinc-200/70 via-indigo-100/40 to-emerald-100/40 blur-2xl"
      />

      {/* Main A4-style Invoice Card */}
      <div className="relative rounded-2xl bg-white border border-zinc-200/90 shadow-[0_24px_60px_-20px_rgba(24,24,27,0.22)] overflow-hidden">
        <div className="h-1.5 w-full bg-zinc-900" />
        <div className="p-6 sm:p-7">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-zinc-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-zinc-900 text-white font-display font-bold text-xs flex items-center justify-center">
                NS
              </div>
              <div>
                <p className="font-display font-bold text-sm text-zinc-900">Northstar Studio</p>
                <p className="text-[11px] text-zinc-500">billing@northstar.studio</p>
              </div>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Paid
              </span>
              <p className="mt-1.5 font-display text-lg font-extrabold tracking-tight text-zinc-900 uppercase">
                Invoice
              </p>
              <p className="text-[11px] font-medium text-zinc-500 tabular-nums">#INV-2026-014</p>
            </div>
          </div>

          {/* Client & Dates */}
          <div className="grid grid-cols-2 gap-4 py-4 border-b border-zinc-100 text-xs">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Prepared For
              </p>
              <p className="mt-1 font-semibold text-zinc-900">Lumina Labs Inc.</p>
              <p className="text-[11px] text-zinc-500">finance@luminalabs.io</p>
            </div>
            <div className="text-right space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Project
              </p>
              <p className="font-medium text-zinc-800">Brand &amp; Design System</p>
              <p className="text-[11px] text-zinc-400 tabular-nums">Due Dec 21, 2026</p>
            </div>
          </div>

          {/* Line items */}
          <div className="py-3.5 space-y-2.5 text-xs">
            {[
              { name: 'Discovery & Brand Strategy', qty: '1 × $2,200', total: '$2,200.00' },
              { name: 'Visual Identity System', qty: '1 × $4,500', total: '$4,500.00' },
              { name: 'Figma UI Component Library', qty: '1 × $3,100', total: '$3,100.00' },
            ].map((row) => (
              <div key={row.name} className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-zinc-800 truncate">{row.name}</p>
                  <p className="text-[10.5px] text-zinc-400 tabular-nums">{row.qty}</p>
                </div>
                <span className="font-semibold text-zinc-900 tabular-nums shrink-0">{row.total}</span>
              </div>
            ))}
          </div>

          {/* Total Box */}
          <div className="mt-2 pt-4 border-t border-zinc-200 space-y-1.5 text-xs">
            <div className="flex justify-between text-zinc-500">
              <span>Discount (5%)</span>
              <span className="tabular-nums text-emerald-700">−$490.00</span>
            </div>
            <div className="flex justify-between text-zinc-500">
              <span>Tax (8%)</span>
              <span className="tabular-nums">+$744.80</span>
            </div>
            <div className="flex items-baseline justify-between pt-2.5 mt-2 border-t border-zinc-900">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                Total Paid
              </span>
              <span className="font-display text-xl font-extrabold tracking-tight text-zinc-900 tabular-nums">
                $10,054.80
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Floating WhatsApp chip */}
      <div className="hidden sm:flex items-center gap-2.5 absolute -bottom-4 -left-6 bg-white border border-zinc-200 shadow-lg rounded-xl px-3.5 py-2.5">
        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <MessageSquare className="w-4 h-4" />
        </div>
        <div>
          <p className="text-[11px] font-bold text-zinc-900">WhatsApp summary copied</p>
          <p className="text-[10px] text-zinc-500">Ready to paste in 1 click</p>
        </div>
      </div>

      {/* Floating PDF chip */}
      <div className="hidden sm:flex items-center gap-2 absolute -top-3.5 -right-4 bg-zinc-900 text-white shadow-lg rounded-full px-3.5 py-1.5 text-[11px] font-semibold">
        <FileDown className="w-3.5 h-3.5 text-amber-300" />
        Crisp A4 PDF
      </div>
    </div>
  );
}

const FEATURES = [
  {
    icon: FileDown,
    title: 'Live A4 PDF Export',
    description:
      'Edit on the left, watch your crisp A4 sheet update live on the right. Print-perfect CSS exports zero UI clutter with 3 agency-grade templates.',
  },
  {
    icon: MessageSquare,
    title: 'WhatsApp Instant Summaries',
    description:
      'Turn any quote or invoice into a clean, bold-formatted WhatsApp message or email draft with line items, totals, and due dates in one click.',
  },
  {
    icon: ArrowRightLeft,
    title: 'Multi-Currency & 1-Click Conversion',
    description:
      'Quote international clients in USD, PKR, GBP, EUR, or AED—and convert approved quotes or estimates directly into invoices with one click.',
  },
];

export default function LandingPage() {
  const [billingCycle, setBillingCycle] = useState('lifetime'); // 'monthly' | 'lifetime'
  const [legalModal, setLegalModal] = useState(null); // 'privacy' | 'terms' | null
  const [checkoutNotice, setCheckoutNotice] = useState('');

  const handleProCheckout = () => {
    setCheckoutNotice('');
    const result = openCheckout(billingCycle);
    if (!result.ok) {
      setCheckoutNotice(
        'Configure VITE_CHECKOUT_URL in your .env file to link your live Gumroad, Paddle, Polar, or Stripe checkout page.'
      );
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 h-16 bg-white/85 backdrop-blur-md border-b border-zinc-200/80">
        <div className="h-full max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center shadow-sm">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M6 4.5H14.5L18.5 8.5V19.5H6V4.5Z"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path d="M9.5 11.5H15M9.5 15H13" stroke="white" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <span className="font-display font-bold text-[17px] tracking-tight text-zinc-900">
              QuoteFlow
            </span>
          </Link>

          <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-zinc-600">
            <a href="#features" className="hover:text-zinc-900 transition-colors">
              Features
            </a>
            <a href="#pricing" className="hover:text-zinc-900 transition-colors">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/app"
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
            >
              Open App
            </Link>
            <Link
              to="/app"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              Start Free
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-zinc-200/70 bg-white">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.35] pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(#d4d4d8 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 lg:pt-20 lg:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-xs font-semibold text-zinc-700">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Built for freelancers, studios &amp; agencies
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-zinc-950 leading-[1.08]">
                Proposals, estimates &amp; invoices in 60 seconds.
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
                Stop wrestling with bloated spreadsheets and clunky templates. Create agency-grade A4 PDFs, share formatted WhatsApp summaries, and convert quotes into invoices in one click.
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                <Link
                  to="/app"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  Start Free — No Card Required
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#pricing"
                  className="inline-flex items-center justify-center px-5 py-3.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-800 text-sm font-semibold transition-colors"
                >
                  View Pricing
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Works instantly in guest mode
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 className="w-4 h-4 text-zinc-400" />
                  USD · PKR · GBP · EUR · AED
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroInvoicePreview />
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-zinc-500">
              Everything you need
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900">
              Fast billing workflow, zero fluff.
            </h2>
            <p className="mt-3 text-base text-zinc-600 leading-relaxed">
              Every detail of QuoteFlow is tuned to help you send polished proposals faster and get paid without friction.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-zinc-300 transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-zinc-900 text-white flex items-center justify-center shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-zinc-900">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm text-zinc-600 leading-relaxed">{feat.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="border-t border-zinc-200/80 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-20">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-zinc-500">
                Simple pricing
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900">
                Start free. Upgrade when you grow.
              </h2>
              <p className="mt-3 text-base text-zinc-600">
                Try the full builder right away—no credit card or sign-up required.
              </p>

              {/* Monthly / Lifetime toggle */}
              <div className="mt-6 inline-flex p-1 rounded-xl bg-zinc-100 border border-zinc-200">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    billingCycle === 'monthly'
                      ? 'bg-white text-zinc-900 shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-800'
                  }`}
                >
                  Monthly — $7/mo
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('lifetime')}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    billingCycle === 'lifetime'
                      ? 'bg-zinc-900 text-white shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-800'
                  }`}
                >
                  Lifetime — $29
                  <span className="px-1.5 py-0.5 rounded bg-amber-400/25 text-amber-300 text-[10px]">
                    Best
                  </span>
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {/* Free Plan */}
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/50 p-7 flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold text-zinc-900">Free</h3>
                  <p className="mt-1 text-sm text-zinc-500">
                    For solo freelancers sending occasional quotes.
                  </p>

                  <div className="mt-6 flex items-baseline gap-1.5">
                    <span className="font-display text-4xl font-extrabold text-zinc-900 tabular-nums">
                      $0
                    </span>
                    <span className="text-sm text-zinc-500">forever</span>
                  </div>

                  <ul className="mt-6 space-y-3 text-sm text-zinc-700">
                    {[
                      'Up to 3 saved documents',
                      'Minimalist A4 template',
                      'Clean A4 PDF export',
                      'WhatsApp & email summaries',
                      'Subtle "Created with QuoteFlow" footer watermark',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-zinc-500 mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to="/app"
                  className="mt-8 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-100 text-sm font-semibold text-zinc-900 transition-colors"
                >
                  Start Free in App
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Pro Plan */}
              <div className="rounded-2xl border-2 border-zinc-900 bg-white p-7 shadow-xl flex flex-col justify-between relative">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-900 text-amber-300 text-[11px] font-bold uppercase tracking-wider absolute -top-3.5 right-6">
                  <Crown className="w-3 h-3" />
                  Most Popular
                </span>

                <div>
                  <h3 className="font-display text-xl font-bold text-zinc-900">Pro</h3>
                  <p className="mt-1 text-sm text-zinc-500">
                    For active freelancers and agencies who bill weekly.
                  </p>

                  <div className="mt-6 flex items-baseline gap-2">
                    <span className="font-display text-4xl font-extrabold text-zinc-900 tabular-nums">
                      {billingCycle === 'monthly' ? '$7' : '$29'}
                    </span>
                    <span className="text-sm text-zinc-500">
                      {billingCycle === 'monthly' ? '/ month · cancel anytime' : 'one-time lifetime access'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">
                    {billingCycle === 'monthly'
                      ? 'Or grab Lifetime access for a single $29 payment.'
                      : 'Or subscribe monthly at $7/mo.'}
                  </p>

                  <ul className="mt-6 space-y-3 text-sm text-zinc-800">
                    {[
                      'Unlimited saved quotes, estimates & invoices',
                      'Watermark-free white-label PDFs',
                      'Executive & Bold Modern templates unlocked',
                      'Custom brand accent colors & hex picker',
                      'Optional Supabase cloud sync across devices',
                      'Instant license key activation',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 space-y-2">
                  <button
                    type="button"
                    onClick={handleProCheckout}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <Crown className="w-4 h-4 text-amber-300" />
                    {billingCycle === 'monthly'
                      ? 'Get Pro — $7/mo'
                      : 'Get Lifetime Pro — $29'}
                  </button>
                  {checkoutNotice && (
                    <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                      {checkoutNotice}
                    </p>
                  )}
                  {!isCheckoutConfigured() && !checkoutNotice && (
                    <p className="text-[11px] text-center text-zinc-400">
                      Set <code className="text-zinc-600">VITE_CHECKOUT_URL</code> to enable live checkout.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-zinc-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-zinc-900">QuoteFlow</span>
            <span>·</span>
            <span>© {new Date().getFullYear()} QuoteFlow. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-zinc-900 transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-zinc-900 transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <Link to="/app" className="font-semibold text-zinc-800 hover:text-zinc-950">
              Launch App
            </Link>
          </div>
        </div>
      </footer>

      {/* Privacy / Terms placeholder modal */}
      <Modal
        open={Boolean(legalModal)}
        onClose={() => setLegalModal(null)}
        title={legalModal === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
        subtitle="Template placeholder — customize before public launch."
      >
        <div className="px-6 py-5 space-y-3 text-sm text-zinc-600 leading-relaxed">
          {legalModal === 'privacy' ? (
            <>
              <p>
                In Guest Mode, QuoteFlow stores your documents, client profiles, and settings exclusively in your browser&apos;s <code className="text-xs bg-zinc-100 px-1 py-0.5 rounded">localStorage</code>.
              </p>
              <p>
                When you choose to sign in with Supabase Auth, your records are synced to your private account protected by Row Level Security (RLS) so only you can read or modify them.
              </p>
              <p className="text-xs text-zinc-400 pt-2">
                Replace this placeholder with your full legal privacy policy prior to commercial launch.
              </p>
            </>
          ) : (
            <>
              <p>
                QuoteFlow provides tools for generating proposals, estimates, and invoices. You remain responsible for verifying tax rates, legal notices, and financial accuracy on documents sent to clients.
              </p>
              <p>
                Pro plans ($7/mo or $29 lifetime) are billed through your configured payment provider and activated via license key or authenticated account status.
              </p>
              <p className="text-xs text-zinc-400 pt-2">
                Replace this placeholder with your full terms of service prior to commercial launch.
              </p>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}
