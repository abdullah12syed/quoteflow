import { useEffect, useRef, useState } from 'react';
import { Lock, ZoomIn, ZoomOut, RotateCcw, Crown } from 'lucide-react';
import { ACCENT_PRESETS, DEFAULT_ACCENT_COLOR, TEMPLATE_LIST } from '../../types/constants.js';
import DocumentSheet from './templates/DocumentSheet.jsx';

const A4_WIDTH_PX = 793.7; // 210mm at 96dpi
const A4_HEIGHT_PX = 1122.5; // 297mm at 96dpi

export default function PreviewPanel({ doc, isPro, onChangeTemplate, onChangeAccent, onOpenUpgrade }) {
  const containerRef = useRef(null);
  const [fitScale, setFitScale] = useState(0.72);
  const [zoomOffset, setZoomOffset] = useState(1);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const measure = () => {
      const available = el.clientWidth - 40;
      const computed = Math.min(0.95, Math.max(0.32, available / A4_WIDTH_PX));
      setFitScale(computed);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = Math.min(1.2, Math.max(0.32, fitScale * zoomOffset));
  const activeTemplateId =
    !isPro && doc.template !== 'minimalist' ? 'minimalist' : doc.template || 'minimalist';
  const activeColor = isPro ? doc.accentColor || DEFAULT_ACCENT_COLOR : DEFAULT_ACCENT_COLOR;

  return (
    <div className="flex flex-col h-full bg-zinc-100/80 border-l border-zinc-200/80">
      {/* Preview Toolbar: Templates, Accent Colors, Zoom */}
      <div className="px-4 py-3 bg-white border-b border-zinc-200 space-y-2.5 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mr-1">
              Template
            </span>
            {TEMPLATE_LIST.map((tpl) => {
              const locked = tpl.proOnly && !isPro;
              const selected = activeTemplateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    if (locked) {
                      onOpenUpgrade(
                        `The ${tpl.name} template is available on QuoteFlow Pro. Upgrade to unlock all premium templates.`
                      );
                    } else {
                      onChangeTemplate(tpl.id);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    selected
                      ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm'
                      : locked
                      ? 'bg-zinc-50 text-zinc-500 border-zinc-200 hover:border-zinc-300 hover:text-zinc-800'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                  }`}
                  title={locked ? 'Pro template — click to upgrade' : tpl.description}
                >
                  <span>{tpl.name}</span>
                  {locked && <Lock className="w-3 h-3 text-amber-500" />}
                </button>
              );
            })}
          </div>

          {/* Zoom Controls */}
          <div className="hidden sm:flex items-center gap-1 bg-zinc-100 rounded-lg p-0.5 border border-zinc-200/70">
            <button
              type="button"
              onClick={() => setZoomOffset((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))}
              className="p-1 rounded-md text-zinc-500 hover:text-zinc-900 hover:bg-white transition-colors cursor-pointer"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 text-[11px] font-medium text-zinc-600 tabular-nums min-w-[38px] text-center">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoomOffset((z) => Math.min(1.35, Number((z + 0.1).toFixed(2))))}
              className="p-1 rounded-md text-zinc-500 hover:text-zinc-900 hover:bg-white transition-colors cursor-pointer"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            {zoomOffset !== 1 && (
              <button
                type="button"
                onClick={() => setZoomOffset(1)}
                className="p-1 rounded-md text-zinc-500 hover:text-zinc-900 hover:bg-white transition-colors cursor-pointer"
                title="Fit to screen"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Accent Color Swatches */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mr-1">
              Accent
            </span>
            {ACCENT_PRESETS.map((preset) => {
              const locked = preset.proOnly && !isPro;
              const selected = activeColor.toLowerCase() === preset.hex.toLowerCase();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    if (locked) {
                      onOpenUpgrade(
                        'Custom brand accent colors are a QuoteFlow Pro feature. Upgrade to personalize your documents.'
                      );
                    } else {
                      onChangeAccent(preset.hex);
                    }
                  }}
                  className={`relative w-6 h-6 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                    selected ? 'ring-2 ring-offset-2 ring-zinc-900 scale-105' : 'hover:scale-110 ring-1 ring-black/10'
                  }`}
                  style={{ backgroundColor: preset.hex }}
                  title={locked ? `${preset.name} (Pro)` : preset.name}
                  aria-label={locked ? `${preset.name} accent color (Pro)` : `Use ${preset.name} accent color`}
                >
                  {locked && <Lock className="w-2.5 h-2.5 text-white/90 drop-shadow" />}
                </button>
              );
            })}

            {/* Custom Hex Picker */}
            {isPro ? (
              <label
                className="relative w-6 h-6 rounded-full border border-dashed border-zinc-400 flex items-center justify-center cursor-pointer hover:border-zinc-900 transition-colors overflow-hidden"
                title="Custom hex color"
              >
                <span className="text-[11px] font-bold text-zinc-600">+</span>
                <input
                  type="color"
                  value={activeColor}
                  onChange={(e) => onChangeAccent(e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </label>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onOpenUpgrade('Unlock custom hex brand colors with QuoteFlow Pro.')
                }
                className="inline-flex items-center gap-1 ml-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 ring-1 ring-amber-200 text-[10.5px] font-semibold hover:bg-amber-100 transition-colors cursor-pointer"
              >
                <Crown className="w-2.5 h-2.5" />
                Unlock colors
              </button>
            )}
          </div>

          {!isPro && (
            <button
              type="button"
              onClick={() =>
                onOpenUpgrade('Remove the "Created with QuoteFlow" PDF watermark by upgrading to Pro.')
              }
              className="text-[11px] font-medium text-zinc-500 hover:text-zinc-900 underline underline-offset-2 cursor-pointer"
            >
              Free PDF watermark active
            </button>
          )}
        </div>
      </div>

      {/* Live A4 Canvas */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto p-5 flex justify-center items-start"
        style={{
          backgroundImage: 'radial-gradient(#d4d4d8 0.8px, transparent 0.8px)',
          backgroundSize: '18px 18px',
        }}
      >
        <div
          style={{
            width: `${A4_WIDTH_PX * scale}px`,
            height: `${A4_HEIGHT_PX * scale}px`,
            position: 'relative',
            flexShrink: 0,
          }}
        >
          <div
            className="origin-top-left shadow-[0_20px_50px_-15px_rgba(24,24,27,0.22)] ring-1 ring-zinc-900/5 rounded-[2px] overflow-hidden"
            style={{
              width: `${A4_WIDTH_PX}px`,
              transform: `scale(${scale})`,
            }}
          >
            <DocumentSheet doc={doc} isPro={isPro} />
          </div>
        </div>
      </div>
    </div>
  );
}
