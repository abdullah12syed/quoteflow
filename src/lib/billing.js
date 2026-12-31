/**
 * QuoteFlow Billing & License Key Verification
 * ---------------------------------------------------------------------------
 * Reads VITE_CHECKOUT_URL for checkout redirection and verifies license keys
 * strictly through the server endpoint (defaults to `/api/verify-license`).
 */

export const CHECKOUT_URL = (import.meta.env.VITE_CHECKOUT_URL || '').trim();
const LICENSE_VERIFY_URL = (
  import.meta.env.VITE_LICENSE_VERIFY_URL || '/api/verify-license'
).trim();

export function isCheckoutConfigured() {
  return (
    Boolean(CHECKOUT_URL) &&
    CHECKOUT_URL.startsWith('http') &&
    !CHECKOUT_URL.includes('your-checkout-link')
  );
}

export function openCheckout(plan = 'lifetime') {
  if (!isCheckoutConfigured()) {
    return {
      ok: false,
      error: 'Checkout URL is not configured yet. Set VITE_CHECKOUT_URL in your .env file.',
    };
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
 * Verifies a QuoteFlow Pro license key via the serverless verification API
 * (`VITE_LICENSE_VERIFY_URL` or `/api/verify-license`).
 * Only server-verified keys can unlock Pro.
 */
export async function verifyLicenseKey(rawKey, { email = '' } = {}) {
  const key = String(rawKey || '').trim();

  if (!key) {
    return { valid: false, message: 'Please enter a license key.' };
  }

  try {
    const response = await fetch(LICENSE_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ licenseKey: key, email }),
    });

    const data = await response.json().catch(() => null);

    if (!data || typeof data !== 'object') {
      return {
        valid: false,
        message: 'License verification service returned an unexpected response. Please try again.',
      };
    }

    if (!response.ok || data.valid !== true) {
      return {
        valid: false,
        message:
          data.error ||
          data.message ||
          'Invalid or refunded license key.',
      };
    }

    return {
      valid: true,
      licenseKey: key,
      planType: data.planType || 'lifetime',
      email: data.email || email,
      message: data.message || 'Pro license verified! All features are now unlocked.',
    };
  } catch {
    return {
      valid: false,
      message: 'Could not reach the license verification server. Please try again shortly.',
    };
  }
}
