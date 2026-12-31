import { DEFAULT_ACCENT_COLOR, TEMPLATES } from '../../../types/constants.js';
import MinimalistTemplate from './MinimalistTemplate.jsx';
import ExecutiveTemplate from './ExecutiveTemplate.jsx';
import BoldModernTemplate from './BoldModernTemplate.jsx';

export default function DocumentSheet({ doc, isPro = false }) {
  if (!doc) return null;

  const requestedTemplate = TEMPLATES[doc.template] || TEMPLATES.minimalist;
  const effectiveTemplate = requestedTemplate.proOnly && !isPro ? 'minimalist' : requestedTemplate.id;
  const effectiveAccent = isPro ? doc.accentColor || DEFAULT_ACCENT_COLOR : DEFAULT_ACCENT_COLOR;
  const showWatermark = !isPro;

  const commonProps = { doc, accentColor: effectiveAccent, showWatermark };

  if (effectiveTemplate === 'executive') {
    return <ExecutiveTemplate {...commonProps} />;
  }
  if (effectiveTemplate === 'bold-modern') {
    return <BoldModernTemplate {...commonProps} />;
  }
  return <MinimalistTemplate {...commonProps} />;
}
