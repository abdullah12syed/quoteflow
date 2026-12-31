import { Link } from 'react-router-dom';
import {
  Cloud,
  Crown,
  FileText,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  Users,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Documents', icon: LayoutDashboard },
  { id: 'builder', label: 'Builder', icon: FileText },
  { id: 'clients', label: 'Clients', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Navbar({
  activeView,
  onNavigate,
  onCreateNew,
  isPro,
  onOpenUpgrade,
  user,
  syncing,
  onOpenAuth,
  onSignOut,
}) {
  return (
    <header className="sticky top-0 z-30 h-14 bg-white/90 backdrop-blur-md border-b border-zinc-200">
      <div className="h-full max-w-[1600px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-6 min-w-0">
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 group"
            title="Back to QuoteFlow home"
          >
            <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center shadow-sm group-hover:bg-zinc-800 transition-colors">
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
            <span className="font-display font-bold text-[16px] tracking-tight text-zinc-900">
              QuoteFlow
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-zinc-100 text-zinc-900'
                      : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <div className="hidden lg:flex items-center gap-2 pl-2.5 pr-1.5 py-1 rounded-full bg-emerald-50/80 border border-emerald-200/80">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span className="text-[11px] font-medium text-emerald-900 max-w-[140px] truncate">
                {syncing ? 'Syncing…' : user.email}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                className="p-1 rounded-full text-emerald-700 hover:text-zinc-900 hover:bg-white/80 transition-colors cursor-pointer"
                title="Sign out"
              >
                <LogOut className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-zinc-200 bg-white hover:bg-zinc-50 text-[11.5px] font-medium text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer"
            >
              <Cloud className="w-3.5 h-3.5 text-zinc-400" />
              Sign in to sync across devices
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              isPro
                ? onNavigate('settings')
                : onOpenUpgrade('Upgrade to unlock unlimited documents, custom colors, and watermark-free PDFs.')
            }
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              isPro
                ? 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200 hover:bg-amber-100'
                : 'bg-zinc-100 text-zinc-600 ring-1 ring-inset ring-zinc-200 hover:bg-zinc-200/70'
            }`}
            title={isPro ? 'QuoteFlow Pro active' : 'Upgrade to Pro'}
          >
            <Crown className={`w-3.5 h-3.5 ${isPro ? 'text-amber-500' : 'text-zinc-400'}`} />
            {isPro ? 'Pro' : 'Free'}
          </button>

          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-[13px] font-semibold transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Document</span>
            <span className="sm:hidden">New</span>
          </button>
        </div>
      </div>

      {/* Mobile Secondary Nav */}
      <nav
        className="md:hidden flex items-center gap-1 px-3 py-1.5 bg-white border-b border-zinc-200 overflow-x-auto"
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isActive ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
        {!user && (
          <button
            type="button"
            onClick={onOpenAuth}
            className="ml-auto flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-600 bg-zinc-100 whitespace-nowrap cursor-pointer"
          >
            <Cloud className="w-3.5 h-3.5" />
            Sync
          </button>
        )}
      </nav>
    </header>
  );
}
