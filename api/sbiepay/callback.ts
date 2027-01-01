import {
  decryptSbiePayPayload,
  getSbiePayConfig,
  parseRequestBody,
  resolveSafeOrigin,
  sanitizeField,
} from './_crypto';

function redirectToApp(res: any, origin: string, params: Record<string, string>) {
  const query = new URLSearchParams(params).toString();
  const target = `${origin}/?${query}`;
  res.statusCode = 303;
  res.setHeader('Location', target);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end();
}

export default async function handler(req: any, res: any) {
  const origin = resolveSafeOrigin(req);

  if (req.method !== 'POST' && req.method !== 'GET') {
    res.setHeader('Allow', 'POST, GET');
    return redirectToApp(res, origin, {
      payment_status: 'error',
      payment_message: 'Invalid callback method.',
    });
  }

  const config = getSbiePayConfig(req);
  if (!config.configured) {
    return redirectToApp(res, origin, {
      payment_status: 'error',
      payment_message: 'Payment gateway is not configured on the server.',
    });
  }

  try {
    const body = await parseRequestBody(req);
    const encData = String(body.encData || req?.query?.encData || '').trim();

    if (!encData || encData.length > 8192) {
      return redirectToApp(res, origin, {
        payment_status: 'fail',
        payment_message: 'Missing or invalid encrypted response from SBIePay.',
      });
    }

    const decrypted = decryptSbiePayPayload(encData, config);
    const parts = decrypted.split('|');

    // Standard SBIePay response fields:
    // 0: merchantOrderNo | 1: sbiOrderRefNo | 2: status | 3: amount | 4: currency |
    // 5: payMode | 6: otherDetails | 7: reason | 8: bankCode | 9: bankRefNo
    const merchantOrderNo = sanitizeField(parts[0], 40);
    const sbiOrderRefNo = sanitizeField(parts[1], 50);
    const rawStatus = sanitizeField(parts[2], 20).toUpperCase();
    const amount = sanitizeField(parts[3], 20);
    const currency = sanitizeField(parts[4], 10).toUpperCase();
    const payMode = sanitizeField(parts[5] || 'SBIePay', 30);
    const reason = sanitizeField(parts[7] || '', 120);
    const bankCode = sanitizeField(parts[8] || 'SBI', 20);
    const bankRefNo = sanitizeField(parts[9] || sbiOrderRefNo, 50);

    if (!/^RHT[A-Z0-9]{6,27}$/i.test(merchantOrderNo)) {
      return redirectToApp(res, origin, {
        payment_status: 'fail',
        payment_message: 'Invalid merchant order reference received.',
      });
    }

    const numericAmount = Number(amount);
    const expectedAmount = config.bookingFeeInr;
    const amountMatches = Number.isFinite(numericAmount) && Math.abs(numericAmount - expectedAmount) < 0.01;
    const currencyMatches = !currency || currency === 'INR';

    if (rawStatus === 'SUCCESS' && amountMatches && currencyMatches) {
      return redirectToApp(res, origin, {
        payment_status: 'success',
        order_id: merchantOrderNo,
        sbi_ref: sbiOrderRefNo,
        bank_ref: bankRefNo,
        bank_code: bankCode,
        pay_mode: payMode,
        amount: numericAmount.toFixed(2),
      });
    }

    if (rawStatus === 'PENDING') {
      return redirectToApp(res, origin, {
        payment_status: 'pending',
        order_id: merchantOrderNo,
        sbi_ref: sbiOrderRefNo,
        amount: amount || expectedAmount.toFixed(2),
        payment_message: reason || 'Payment is awaiting confirmation from SBI.',
      });
    }

    return redirectToApp(res, origin, {
      payment_status: 'fail',
      order_id: merchantOrderNo,
      payment_message: reason || 'Payment was declined or cancelled.',
    });
  } catch (err: any) {
    console.error('[SBIePay Callback Error]:', err?.message || err);
    return redirectToApp(res, origin, {
      payment_status: 'error',
      payment_message: 'Unable to verify encrypted SBIePay callback response.',
    });
  }
}
