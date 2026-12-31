/**
 * QuoteFlow Billing & License Key Verification
 * ---------------------------------------------------------------------------
 * Reads VITE_CHECKOUT_URL for checkout redirection and exposes
 * `verifyLicenseKey()` ready to connect to Gumroad, Paddle, Polar, or a
 * Supabase Edge Function via VITE_LICENSE_VERIFY_URL.
 */

export const CHECKOUT_URL = (import.meta.env.VITE_CHECKOUT_URL || '').trim();
const LICENSE_VERIFY_URL = (import.meta.env.VITE_LICENSE_VERIFY_URL || '').trim();

export function isCheckoutConfigured() {
  return Boolean(CHECKOUT_URL) && CHECKOUT_URL.startsWith('http') && !CHECKOUT_URL.includes('your-checkout-link');
}

export function openCheckout(plan = 'lifetime') {
  if (!isCheckoutConfigured()) {
    return { ok: false, error: 'Checkout URL is not configured yet. Set VITE_CHECKOUT_URL in your .env file.' };
  }
  const url = CHECKOUT_URL.includes('?')
    ? `${CHECKOUT_URL}&plan=${encodeURIComponent(plan)}`
    : `${CHECKOUT_URL}?plan=${encodeURIComponent(plan)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
  return { ok: true, url };
}

export function maskLicenseKey(key = '') {
  const clean = String(key).trim();
  if (!clean) return '';
  if (clean.length <= 8) return `${clean.slice(0, 2)}••••${clean.slice(-2)}`;
  return `${clean.slice(0, 6)}••••••${clean.slice(-4)}`;
}

/**
 * Validates a QuoteFlow Pro license key.
 * - If `VITE_LICENSE_VERIFY_URL` is configured, POSTs `{ licenseKey, email }`
 *   to your server/Edge Function expecting `{ valid: boolean, planType?: 'monthly' | 'lifetime', message?: string }`.
 * - Otherwise, validates against the standard QuoteFlow / Gumroad license key format
 *   so local & pre-webhook testing works cleanly until your billing API is hooked up.
 */
export async function verifyLicenseKey(rawKey, { email = '' } = {}) {
  const key = String(rawKey || '').trim().toUpperCase();

  if (!key) {
    return { valid: false, message: 'Please enter a license key.' };
  }

  // Live server-side verification hook (Gumroad / Paddle / Polar / Supabase Edge Function)
  if (LICENSE_VERIFY_URL && LICENSE_VERIFY_URL.startsWith('http')) {
    try {
      const response = await fetch(LICENSE_VERIFY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseKey: key, email }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.valid) {
        return {
          valid: false,
          message: data?.message || 'License key could not be verified. Please double-check and try again.',
        };
      }
      return {
        valid: true,
        licenseKey: key,
        planType: data.planType || 'lifetime',
        message: data.message || 'Pro license verified! All features are now unlocked.',
      };
    } catch {
      return {
        valid: false,
        message: 'Could not reach the license verification server. Please try again shortly.',
      };
    }
  }

  // Fallback format check when no verification endpoint is wired yet:
  // Supports QuoteFlow format (QF-PRO-XXXX-XXXX / QF-LIFE-XXXX-XXXX) or Gumroad UUID-style keys (XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX).
  const qfPattern = /^QF-(PRO|LIFE)-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
  const gumroadPattern = /^[A-Z0-9]{8}-[A-Z0-9]{8}-[A-Z0-9]{8}-[A-Z0-9]{8}$/;

  if (qfPattern.test(key)) {
    const planType = key.startsWith('QF-LIFE-') ? 'lifetime' : 'monthly';
    return {
      valid: true,
      licenseKey: key,
      planType,
      message: 'QuoteFlow Pro license accepted! Connect VITE_LICENSE_VERIFY_URL to enable live provider validation.',
    };
  }

  if (gumroadPattern.test(key)) {
    return {
      valid: true,
      licenseKey: key,
      planType: 'lifetime',
      message: 'License key accepted! Connect VITE_LICENSE_VERIFY_URL to verify live with Gumroad/Polar/Paddle.',
    };
  }

  return {
    valid: false,
    message: 'Invalid key format. Use QF-PRO-XXXX-XXXX, QF-LIFE-XXXX-XXXX, or your 4-group Gumroad license key.',
  };
}
