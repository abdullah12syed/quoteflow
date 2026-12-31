import { useState, useMemo } from 'react';
import { Copy, Check, Mail, MessageSquare, ExternalLink } from 'lucide-react';
import Modal from './Modal.jsx';
import { buildEmailSummary, buildWhatsAppSummary } from '../../lib/format.js';

export default function ShareModal({ open, doc, isPro, onClose, onCopied }) {
  const [channel, setChannel] = useState('whatsapp');
  const [copiedKey, setCopiedKey] = useState('');

  const whatsappText = useMemo(() => (doc ? buildWhatsAppSummary(doc, isPro) : ''), [doc, isPro]);
  const emailData = useMemo(() => (doc ? buildEmailSummary(doc) : { subject: '', body: '' }), [doc]);

  if (!doc) return null;

  const copyText = async (text, key, label) => {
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
    setCopiedKey(key);
    onCopied?.(`${label} copied to clipboard`);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  const waHref = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;
  const mailHref = `mailto:${encodeURIComponent(doc.client?.email || '')}?subject=${encodeURIComponent(
    emailData.subject
  )}&body=${encodeURIComponent(emailData.body)}`;

  return (
    <Modal
      open={open}
      onClose={onClose}
      maxWidth="max-w-xl"
      title={`Share ${doc.docNumber || 'Document'}`}
      subtitle="Copy a formatted summary ready for WhatsApp or email."
    >
      <div className="px-6 py-5 space-y-4">
        {/* Channel Switcher */}
        <div className="inline-flex p-1 rounded-xl bg-zinc-100 border border-zinc-200/70">
          <button
            type="button"
            onClick={() => setChannel('whatsapp')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              channel === 'whatsapp'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            WhatsApp Summary
          </button>
          <button
            type="button"
            onClick={() => setChannel('email')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              channel === 'email'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            Email Draft
          </button>
        </div>

        {channel === 'whatsapp' ? (
          <div className="space-y-3">
            <pre className="w-full max-h-[300px] overflow-auto rounded-xl bg-zinc-50 border border-zinc-200 p-4 text-[12.5px] leading-relaxed text-zinc-800 font-sans whitespace-pre-wrap">
              {whatsappText}
            </pre>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open in WhatsApp
              </a>
              <button
                type="button"
                onClick={() => copyText(whatsappText, 'wa', 'WhatsApp summary')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                {copiedKey === 'wa' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === 'wa' ? 'Copied!' : 'Copy WhatsApp Summary'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl bg-zinc-50 border border-zinc-200 px-3.5 py-2.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Subject</p>
                <p className="text-xs font-medium text-zinc-800 truncate">{emailData.subject}</p>
              </div>
              <button
                type="button"
                onClick={() => copyText(emailData.subject, 'sub', 'Email subject')}
                className="shrink-0 p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/70 transition-colors cursor-pointer"
                title="Copy subject"
              >
                {copiedKey === 'sub' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <pre className="w-full max-h-[250px] overflow-auto rounded-xl bg-zinc-50 border border-zinc-200 p-4 text-[12.5px] leading-relaxed text-zinc-800 font-sans whitespace-pre-wrap">
              {emailData.body}
            </pre>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <a
                href={mailHref}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700 transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                Open Mail App
              </a>
              <button
                type="button"
                onClick={() => copyText(emailData.body, 'email', 'Email body')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                {copiedKey === 'email' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === 'email' ? 'Copied!' : 'Copy Email Body'}
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
