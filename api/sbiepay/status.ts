import http from 'http';
import https from 'https';
import tls from 'tls';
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

async function postFormViaOptionalProxy(
  targetUrlStr: string,
  formEncodedBody: string
): Promise<{ ok: boolean; text: string }> {
  const proxyRaw = (
    process.env.FIXIE_URL ||
    process.env.QUOTAGUARDSTATIC_URL ||
    process.env.SBIEPAY_PROXY_URL ||
    ''
  ).trim();

  if (!proxyRaw) {
    const response = await fetch(targetUrlStr, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formEncodedBody,
      signal: AbortSignal.timeout(10000),
    });
    return {
      ok: response.ok,
      text: (await response.text()).trim(),
    };
  }

  const targetUrl = new URL(targetUrlStr);
  const proxyUrl = new URL(proxyRaw);
  if (proxyUrl.protocol !== 'http:' && proxyUrl.protocol !== 'https:') {
    throw new Error('Unsupported outbound proxy protocol.');
  }

  const targetPort = Number(targetUrl.port || 443);
  const proxyPort = Number(proxyUrl.port || (proxyUrl.protocol === 'https:' ? 443 : 80));
  const connectHeaders: Record<string, string> = {
    Host: `${targetUrl.hostname}:${targetPort}`,
  };
  if (proxyUrl.username || proxyUrl.password) {
    const creds = `${decodeURIComponent(proxyUrl.username)}:${decodeURIComponent(proxyUrl.password)}`;
    connectHeaders['Proxy-Authorization'] = `Basic ${Buffer.from(creds).toString('base64')}`;
  }

  return new Promise((resolve, reject) => {
    let settled = false;
    const finishResolve = (val: { ok: boolean; text: string }) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };
    const finishReject = (err: unknown) => {
      if (settled) return;
      settled = true;
      reject(err);
    };

    const transport = proxyUrl.protocol === 'https:' ? https : http;
    const connectReq = transport.request({
      hostname: proxyUrl.hostname,
      port: proxyPort,
      method: 'CONNECT',
      path: `${targetUrl.hostname}:${targetPort}`,
      headers: connectHeaders,
      timeout: 10000,
    });

    connectReq.on('timeout', () => {
      connectReq.destroy();
      finishReject(new Error('Proxy connection timed out'));
    });
    connectReq.on('error', finishReject);

    connectReq.on('connect', (connectRes, socket) => {
      if (connectRes.statusCode !== 200) {
        socket.destroy();
        finishReject(new Error(`Proxy CONNECT failed with status ${connectRes.statusCode}`));
        return;
      }

      const tlsSocket = tls.connect({
        socket,
        servername: targetUrl.hostname,
      });
      tlsSocket.on('error', (err) => {
        tlsSocket.destroy();
        finishReject(err);
      });

      const apiReq = https.request(
        {
          hostname: targetUrl.hostname,
          port: targetPort,
          path: `${targetUrl.pathname}${targetUrl.search}`,
          method: 'POST',
          agent: false,
          createConnection: () => tlsSocket,
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Content-Length': Buffer.byteLength(formEncodedBody),
          },
          timeout: 10000,
        },
        (apiRes) => {
          const chunks: Buffer[] = [];
          apiRes.on('data', (chunk: Buffer | string) => {
            chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
          });
          apiRes.on('end', () => {
            const status = apiRes.statusCode || 0;
            finishResolve({
              ok: status >= 200 && status < 300,
              text: Buffer.concat(chunks).toString('utf8').trim(),
            });
          });
        }
      );

      apiReq.on('timeout', () => {
        apiReq.destroy();
        tlsSocket.destroy();
        finishReject(new Error('SBIePay status request timed out'));
      });
      apiReq.on('error', (err) => {
        tlsSocket.destroy();
        finishReject(err);
      });
      apiReq.write(formEncodedBody);
      apiReq.end();
    });

    connectReq.end();
  });
}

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

    const { ok: upstreamOk, text: rawText } = await postFormViaOptionalProxy(
      config.statusUrl,
      formBody.toString()
    );

    if (!upstreamOk || !rawText) {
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
