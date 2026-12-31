const GUMROAD_VERIFY_URL = 'https://api.gumroad.com/v2/licenses/verify';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({
      valid: false,
      error: 'Method not allowed. Use POST.',
    });
  }

  const productId = (process.env.GUMROAD_PRODUCT_ID || '').trim();
  if (!productId) {
    return res.status(500).json({
      valid: false,
      error: 'License verification is not configured on the server (missing GUMROAD_PRODUCT_ID).',
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({
        valid: false,
        error: 'Invalid JSON request body.',
      });
    }
  }

  const licenseKey = typeof body?.licenseKey === 'string' ? body.licenseKey.trim() : '';
  if (!licenseKey) {
    return res.status(400).json({
      valid: false,
      error: 'Please enter a license key.',
    });
  }

  const params = new URLSearchParams({
    product_id: productId,
    license_key: licenseKey,
    increment_uses_count: 'true',
  });

  let gumroadRes;
  try {
    gumroadRes = await fetch(GUMROAD_VERIFY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });
  } catch {
    return res.status(502).json({
      valid: false,
      error: 'Could not reach Gumroad to verify your license. Please try again.',
    });
  }

  let data;
  try {
    data = await gumroadRes.json();
  } catch {
    return res.status(502).json({
      valid: false,
      error: 'Received an unexpected response from Gumroad. Please try again.',
    });
  }

  const isValid =
    data?.success === true &&
    !data.purchase?.refunded &&
    !data.purchase?.chargebacked;

  if (!isValid) {
    return res.status(400).json({
      valid: false,
      error: 'Invalid or refunded license key.',
    });
  }

  return res.status(200).json({
    valid: true,
    planType: 'lifetime',
    email: data.purchase?.email,
  });
}
