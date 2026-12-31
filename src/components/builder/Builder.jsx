import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Download,
  Eye,
  MessageSquare,
  PenLine,
  ArrowRightLeft,
  Copy,
  Share2,
} from 'lucide-react';
import EditorPanel from './EditorPanel.jsx';
import PreviewPanel from './PreviewPanel.jsx';
import { StatusBadge } from '../ui/Badge.jsx';
import { buildWhatsAppSummary } from '../../lib/format.js';

export default function Builder({
  doc,
  clients,
  isPro,
  savedLabel,
  onChange,
  onBack,
  onDownloadPdf,
  onOpenShare,
  onDuplicate,
  onConvertToInvoice,
  onSaveClientFromDoc,
  onSyncBusinessDefaults,
  onOpenUpgrade,
  onNotify,
}) {
  const [mobileTab, setMobileTab] = useState('edit'); // 'edit' | 'preview'
  const [waCopied, setWaCopied] = useState(false);

  if (!doc) {
    return (
      <div className="max-w-lg mx-auto py-24 text-center px-4">
        <p className="text-sm text-zinc-500">No document selected.</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 px-4 py-2 rounded-lg bg-zinc-900 text-white text-sm font-semibold cursor-pointer"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const handleQuickCopyWhatsApp = async () => {
    const text = buildWhatsAppSummary(doc, isPro);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setWaCopied(true);
    onNotify?.('WhatsApp summary copied — ready to paste!', 'success');
    setTimeout(() => setWaCopied(false), 1800);
  };

  return (
    <div className="flex flex-col lg:h-[calc(100vh-56px)]">
      {/* Builder Action Sub-bar */}
      <div className="bg-white border-b border-zinc-200 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Documents</span>
          </button>

          <div className="h-4 w-px bg-zinc-200 shrink-0" />

          <div className="min-w-0 flex items-center gap-2.5">
            <span className="font-display font-bold text-sm text-zinc-900 tabular-nums truncate">
              {doc.docNumber || 'DRAFT'}
            </span>
            <StatusBadge status={doc.status} />
            <span className="hidden xl:inline text-[11px] text-zinc-400">
              {savedLabel}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(doc.type === 'quote' || doc.type === 'estimate') && (
            <button
              type="button"
              onClick={() => onConvertToInvoice(doc)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-colors cursor-pointer"
              title="Convert to a new Invoice"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              Convert to Invoice
            </button>
          )}

          <button
            type="button"
            onClick={() => onDuplicate(doc)}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-medium transition-colors cursor-pointer"
            title="Duplicate document"
          >
            <Copy className="w-3.5 h-3.5" />
            Duplicate
          </button>

          <button
            type="button"
            onClick={handleQuickCopyWhatsApp}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            {waCopied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
            )}
            <span className="hidden sm:inline">{waCopied ? 'Copied!' : 'Copy WhatsApp'}</span>
            <span className="sm:hidden">{waCopied ? 'Copied' : 'WhatsApp'}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenShare(doc)}
            className="p-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer"
            title="Preview WhatsApp & Email share text"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onDownloadPdf(doc)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors shadow-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="lg:hidden bg-zinc-100 border-b border-zinc-200 px-4 py-2">
        <div className="grid grid-cols-2 p-1 rounded-xl bg-white border border-zinc-200">
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mobileTab === 'edit' ? 'bg-zinc-900 text-white' : 'text-zinc-600'
            }`}
          >
            <PenLine className="w-3.5 h-3.5" />
            Editor
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mobileTab === 'preview' ? 'bg-zinc-900 text-white' : 'text-zinc-600'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Live A4 Preview
          </button>
        </div>
      </div>

      {/* Main Split-Screen Workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Editor Panel */}
        <div
          className={`lg:col-span-5 xl:col-span-5 lg:overflow-y-auto bg-zinc-50 px-4 sm:px-5 pt-4 ${
            mobileTab === 'edit' ? 'block' : 'hidden lg:block'
          }`}
        >
          <EditorPanel
            doc={doc}
            clients={clients}
            onChange={onChange}
            onSaveClientFromDoc={onSaveClientFromDoc}
            onSyncBusinessDefaults={onSyncBusinessDefaults}
            onNotify={onNotify}
          />
        </div>

        {/* Right Live A4 Preview Panel */}
        <div
          className={`lg:col-span-7 xl:col-span-7 min-h-[70vh] lg:min-h-0 lg:overflow-hidden ${
            mobileTab === 'preview' ? 'block' : 'hidden lg:block'
          }`}
        >
          <PreviewPanel
            doc={doc}
            isPro={isPro}
            onChangeTemplate={(template) => onChange({ ...doc, template })}
            onChangeAccent={(accentColor) => onChange({ ...doc, accentColor })}
            onOpenUpgrade={onOpenUpgrade}
          />
        </div>
      </div>
    </div>
  );
}
