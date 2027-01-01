import {
  checkRateLimit,
  encryptSbiePayPayload,
  generateMerchantOrderNo,
  getClientIp,
  getSbiePayConfig,
  isAllowedSbiePayUrl,
  isValidBookingDate,
  parseRequestBody,
  sanitizeField,
  sendJson,
} from './_crypto';

const ALLOWED_SERVICES = new Set(['General Consultation', 'Follow Up']);

export default async function handler(req: any, res: any) {
  if (req.method === 'GET') {
    const config = getSbiePayConfig(req);
    return sendJson(res, 200, {
      configured: config.configured,
      mode: config.mode,
      settlementMode: config.settlementMode,
      currency: config.currency,
      bookingFeeInr: config.bookingFeeInr,
      encryptionAlgorithm: config.configured ? 'AES-CBC (Server-Side Node.js crypto)' : null,
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (!checkRateLimit(`initiate:${getClientIp(req)}`, 20, 10 * 60 * 1000)) {
    return sendJson(res, 429, { ok: false, error: 'Too many payment requests. Please wait a few minutes and try again.' });
  }

  const config = getSbiePayConfig(req);
  if (!config.configured) {
    return sendJson(res, 503, {
      ok: false,
      configured: false,
      mode: config.mode,
      error:
        'SBIePay credentials are not configured yet on the server. Set SBIEPAY_MERCHANT_ID and SBIEPAY_ENCRYPTION_KEY in your hosting environment variables after receiving your SBIePay kit.',
    });
  }

  try {
    const body = await parseRequestBody(req);

    const patientName = sanitizeField(body.patientName, 80);
    const phoneDigits = String(body.phone || '').replace(/\D/g, '').slice(-10);
    const doctorName = sanitizeField(body.doctorName || 'Any Specialist', 60);
    const appointmentDate = sanitizeField(body.date || '', 20);
    const rawService = sanitizeField(body.service || 'General Consultation', 40);
    const service = ALLOWED_SERVICES.has(rawService) ? rawService : 'General Consultation';

    if (!patientName || patientName.length < 2) {
      return sendJson(res, 400, { ok: false, error: 'Valid patient name is required.' });
    }
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      return sendJson(res, 400, { ok: false, error: 'Valid 10-digit Indian mobile number is required.' });
    }
    if (!isValidBookingDate(appointmentDate)) {
      return sendJson(res, 400, { ok: false, error: 'Valid upcoming appointment date (YYYY-MM-DD) is required.' });
    }

    // Always enforce the server-configured OPD booking fee (never trust client-submitted amount)
    const orderAmount = config.bookingFeeInr.toFixed(2);
    const merchantOrderNo = generateMerchantOrderNo();
    const customerId = `RHT${phoneDigits}`;
    const otherDetails = sanitizeField(`${patientName} - ${doctorName} - ${service} - ${appointmentDate}`, 100);

    // Official SBIePay Single-Account Request Pipe Format
    const plainPayload = [
      config.merchantId,
      'DOM',
      config.country,
      config.currency,
      orderAmount,
      otherDetails,
      config.successUrl,
      config.failUrl,
      config.aggregatorId,
      merchantOrderNo,
      customerId,
      'NB',
      'ONLINE',
      'ONLINE',
    ].join('|');

    if (!isAllowedSbiePayUrl(config.gatewayUrl)) {
      return sendJson(res, 500, { ok: false, error: 'Invalid SBIePay gateway URL configuration.' });
    }

    const encryptTrans = encryptSbiePayPayload(plainPayload, config);

    return sendJson(res, 200, {
      ok: true,
      configured: true,
      mode: config.mode,
      gatewayUrl: config.gatewayUrl,
      merchantId: config.merchantId,
      encryptTrans,
      merchantOrderNo,
      amount: Number(orderAmount),
      currency: config.currency,
    });
  } catch (err: any) {
    if (err?.message === 'PAYLOAD_TOO_LARGE') {
      return sendJson(res, 413, { ok: false, error: 'Request payload is too large.' });
    }
    console.error('[SBIePay Initiate Error]:', err?.message || err);
    return sendJson(res, 500, {
      ok: false,
      error: 'Unable to prepare encrypted SBIePay transaction request. Check server key configuration.',
    });
  }
}
