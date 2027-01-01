import {
  checkRateLimit,
  getClientIp,
  getSbiePayConfig,
  isAllowedSbiePayUrl,
  parseRequestBody,
  safeEqualString,
  sanitizeField,
  sendJson,
} from './_crypto';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (!checkRateLimit(`status:${getClientIp(req)}`, 30, 10 * 60 * 1000)) {
    return sendJson(res, 429, { ok: false, verified: false, error: 'Too many verification requests. Please wait a few minutes.' });
  }

  const config = getSbiePayConfig(req);
  if (!config.configured) {
    return sendJson(res, 503, {
      ok: false,
      configured: false,
      verified: false,
      error: 'SBIePay server credentials are not configured yet.',
    });
  }

  try {
    const body = await parseRequestBody(req);
    const merchantOrderNo = sanitizeField(body.merchantOrderNo, 40);

    if (!/^RHT[A-Z0-9]{6,27}$/i.test(merchantOrderNo)) {
      return sendJson(res, 400, { ok: false, verified: false, error: 'Invalid merchantOrderNo format.' });
    }

    if (!isAllowedSbiePayUrl(config.statusUrl)) {
      return sendJson(res, 500, { ok: false, verified: false, error: 'Invalid SBIePay status URL.' });
    }

    const expectedAmount = config.bookingFeeInr.toFixed(2);
    // SBIePay Double Verification format: |merchantId|merchantOrderNo|amount
    const queryRequest = `|${config.merchantId}|${merchantOrderNo}|${expectedAmount}`;

    const formBody = new URLSearchParams({
      queryRequest,
      aggregatorId: config.aggregatorId,
      merchantId: config.merchantId,
    });

    const response = await fetch(config.statusUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formBody.toString(),
      signal: AbortSignal.timeout(10000),
    });

    const rawText = (await response.text()).trim();
    if (!response.ok || !rawText) {
      return sendJson(res, 502, {
        ok: false,
        verified: false,
        error: 'Unable to reach SBIePay double verification service.',
      });
    }

    // Typical DV pipe response:
    // merchantId|merchantOrderNo|sbiOrderRefNo|status|country|currency|otherDetails|amount|...
    const fields = rawText.split('|');
    const upperFields = fields.map((f) => f.trim().toUpperCase());
    const dvStatus = upperFields.includes('SUCCESS')
      ? 'SUCCESS'
      : upperFields.includes('PENDING')
      ? 'PENDING'
      : 'FAIL';

    const returnedRef = sanitizeField(fields[2] || fields[1] || '', 50);
    const returnedOrderNo = sanitizeField(fields[1] || '', 40);

    const amountVerified = fields.some((f) => {
      const n = Number(f.trim());
      return Number.isFinite(n) && Math.abs(n - config.bookingFeeInr) < 0.01;
    });

    const verified =
      dvStatus === 'SUCCESS' &&
      Boolean(returnedOrderNo) &&
      safeEqualString(returnedOrderNo, merchantOrderNo) &&
      amountVerified;

    return sendJson(res, 200, {
      ok: true,
      configured: true,
      verified,
      status: dvStatus,
      merchantOrderNo: returnedOrderNo || merchantOrderNo,
      sbiOrderRefNo: returnedRef,
      amount: config.bookingFeeInr,
      currency: config.currency,
    });
  } catch (err: any) {
    if (err?.message === 'PAYLOAD_TOO_LARGE') {
      return sendJson(res, 413, { ok: false, verified: false, error: 'Request payload is too large.' });
    }
    console.error('[SBIePay Status Query Error]:', err?.message || err);
    return sendJson(res, 502, {
      ok: false,
      verified: false,
      error: 'Error verifying payment status with SBIePay.',
    });
  }
}
