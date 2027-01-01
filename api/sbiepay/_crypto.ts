import crypto from 'crypto';

export type SbiePayMode = 'test' | 'production';

export interface SbiePayConfig {
  configured: boolean;
  mode: SbiePayMode;
  merchantId: string;
  aggregatorId: string;
  encryptionKey: string;
  keyEncoding: 'utf8' | 'base64';
  customIv: string;
  gatewayUrl: string;
  statusUrl: string;
  successUrl: string;
  failUrl: string;
  settlementMode: 'single' | 'multiple';
  currency: string;
  country: string;
  bookingFeeInr: number;
}

const DEFAULT_BOOKING_FEE_INR = 500;
const MAX_BODY_BYTES = 16 * 1024; // 16 KB cap prevents memory exhaustion

const SBIEPAY_ENDPOINTS = {
  test: {
    gatewayUrl: 'https://test.sbiepay.sbi/secure/AggregatorHostedListener',
    statusUrl: 'https://test.sbiepay.sbi/payagg/statusQuery/getStatusQuery',
  },
  production: {
    gatewayUrl: 'https://www.sbiepay.sbi/secure/AggregatorHostedListener',
    statusUrl: 'https://www.sbiepay.sbi/payagg/statusQuery/getStatusQuery',
  },
} as const;

const ALLOWED_SBIEPAY_HOSTS = new Set([
  'test.sbiepay.sbi',
  'www.sbiepay.sbi',
]);

const ALLOWED_REDIRECT_HOSTS = new Set([
  'rahaathospital.in',
  'www.rahaathospital.in',
  'rahat-hospital-reserch-centre-w9oe.vercel.app',
  'raahathospital.com',
  'www.raahathospital.com',
]);

// Simple in-memory per-instance rate limiter (best-effort throttle for serverless abuse)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function getClientIp(req: any): string {
  const fwd = String(req?.headers?.['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || String(req?.socket?.remoteAddress || 'unknown');
}

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || now >= entry.resetAt) {
    // Opportunistic cleanup keeps map bounded
    if (rateBuckets.size > 500) {
      for (const [k, v] of rateBuckets) {
        if (now >= v.resetAt) rateBuckets.delete(k);
      }
    }
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

function getEnvAllowedHosts(): Set<string> {
  const hosts = new Set(ALLOWED_REDIRECT_HOSTS);
  for (const raw of [
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
  ]) {
    const cleaned = String(raw || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (cleaned && /^[a-z0-9.-]+$/.test(cleaned)) {
      hosts.add(cleaned);
    }
  }
  if (process.env.NODE_ENV !== 'production') {
    hosts.add('localhost');
    hosts.add('127.0.0.1');
  }
  return hosts;
}

/**
 * Returns a trusted site origin for post-payment redirects without blindly
 * trusting spoofable Host / X-Forwarded-Host headers.
 */
export function resolveSafeOrigin(req: any): string {
  const configured = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'https:' || (process.env.NODE_ENV !== 'production' && parsed.protocol === 'http:')) {
        return parsed.origin;
      }
    } catch {
      // Ignore malformed APP_URL and check allowlisted hosting origins below
    }
  }

  const allowedHosts = getEnvAllowedHosts();
  const rawProto = String(req?.headers?.['x-forwarded-proto'] || 'https').split(',')[0].trim();
  const rawHost = String(req?.headers?.['x-forwarded-host'] || req?.headers?.host || '').split(',')[0].trim().toLowerCase();

  if (/^[a-z0-9.-]+(:\d{1,5})?$/.test(rawHost)) {
    const hostnameOnly = rawHost.split(':')[0];
    if (allowedHosts.has(hostnameOnly)) {
      const proto = rawProto === 'http' && (hostnameOnly === 'localhost' || hostnameOnly === '127.0.0.1')
        ? 'http'
        : 'https';
      return `${proto}://${rawHost}`;
    }
  }

  const prodUrl = (process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || '').trim();
  if (prodUrl && /^[a-zA-Z0-9.-]+$/.test(prodUrl)) {
    return `https://${prodUrl}`;
  }

  return 'https://rahat-hospital-reserch-centre-w9oe.vercel.app';
}

export function getSbiePayConfig(req?: any): SbiePayConfig {
  const rawMode = (process.env.SBIEPAY_MODE || 'test').trim().toLowerCase();
  const mode: SbiePayMode = rawMode === 'production' ? 'production' : 'test';
  const defaults = SBIEPAY_ENDPOINTS[mode];

  const merchantId = (process.env.SBIEPAY_MERCHANT_ID || '').trim();
  const encryptionKey = (process.env.SBIEPAY_ENCRYPTION_KEY || '').trim();
  const aggregatorId = (process.env.SBIEPAY_AGGREGATOR_ID || 'SBIEPAY').trim() || 'SBIEPAY';
  const keyEncoding = (process.env.SBIEPAY_KEY_ENCODING || 'utf8').trim().toLowerCase() === 'base64' ? 'base64' : 'utf8';
  const customIv = (process.env.SBIEPAY_ENCRYPTION_IV || '').trim();

  const origin = req
    ? resolveSafeOrigin(req)
    : (process.env.APP_URL || 'https://rahat-hospital-reserch-centre-w9oe.vercel.app').replace(/\/+$/, '');
  const defaultCallback = `${origin}/api/sbiepay/callback`;

  const feeRaw = Number(process.env.OPD_BOOKING_FEE_INR || DEFAULT_BOOKING_FEE_INR);
  const bookingFeeInr = Number.isFinite(feeRaw) && feeRaw >= 1 && feeRaw <= 50000
    ? Number(feeRaw.toFixed(2))
    : DEFAULT_BOOKING_FEE_INR;

  return {
    configured: Boolean(merchantId && encryptionKey),
    mode,
    merchantId,
    aggregatorId,
    encryptionKey,
    keyEncoding,
    customIv,
    gatewayUrl: defaults.gatewayUrl,
    statusUrl: defaults.statusUrl,
    successUrl: (process.env.SBIEPAY_SUCCESS_URL || defaultCallback).trim(),
    failUrl: (process.env.SBIEPAY_FAIL_URL || defaultCallback).trim(),
    settlementMode: (process.env.SBIEPAY_SETTLEMENT_MODE || 'single').trim().toLowerCase() === 'multiple' ? 'multiple' : 'single',
    currency: 'INR',
    country: 'IN',
    bookingFeeInr,
  };
}

export function isAllowedSbiePayUrl(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    return parsed.protocol === 'https:' && ALLOWED_SBIEPAY_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

function deriveKeyAndIv(config: SbiePayConfig): { algorithm: string; key: Buffer; iv: Buffer } {
  const keyBuf = config.keyEncoding === 'base64'
    ? Buffer.from(config.encryptionKey, 'base64')
    : Buffer.from(config.encryptionKey, 'utf8');

  let algorithm: string;
  if (keyBuf.length === 16) algorithm = 'aes-128-cbc';
  else if (keyBuf.length === 24) algorithm = 'aes-192-cbc';
  else if (keyBuf.length === 32) algorithm = 'aes-256-cbc';
  else throw new Error('SBIEPAY_ENCRYPTION_KEY must be 16, 24, or 32 bytes (AES-128/192/256).');

  let ivBuf: Buffer;
  if (config.customIv) {
    ivBuf = config.keyEncoding === 'base64'
      ? Buffer.from(config.customIv, 'base64')
      : Buffer.from(config.customIv, 'utf8');
    if (ivBuf.length !== 16) {
      throw new Error('SBIEPAY_ENCRYPTION_IV must be exactly 16 bytes.');
    }
  } else {
    // Standard SBIePay AES-CBC convention uses the first 16 bytes of the key as IV
    ivBuf = keyBuf.subarray(0, 16);
  }

  return { algorithm, key: keyBuf, iv: ivBuf };
}

export function encryptSbiePayPayload(plainText: string, config: SbiePayConfig): string {
  const { algorithm, key, iv } = deriveKeyAndIv(config);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  return Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]).toString('base64');
}

export function decryptSbiePayPayload(cipherTextBase64: string, config: SbiePayConfig): string {
  const { algorithm, key, iv } = deriveKeyAndIv(config);
  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  return Buffer.concat([
    decipher.update(Buffer.from(cipherTextBase64, 'base64')),
    decipher.final(),
  ]).toString('utf8');
}

export function sanitizeField(value: unknown, maxLen = 80): string {
  return String(value ?? '')
    .replace(/[|<>\r\n\t]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function isValidBookingDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== dateStr) return false;
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const diffDays = (parsed.getTime() - todayUtc) / (1000 * 60 * 60 * 24);
  return diffDays >= -1 && diffDays <= 90;
}

export function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function generateMerchantOrderNo(): string {
  const stamp = Date.now().toString();
  const rand = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `RHT${stamp}${rand}`.slice(0, 30);
}

export async function parseRequestBody(req: any): Promise<Record<string, any>> {
  if (req?.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req?.body === 'string') {
    const raw = req.body.trim();
    if (!raw || raw.length > MAX_BODY_BYTES) return {};
    if (raw.startsWith('{')) {
      try {
        return JSON.parse(raw);
      } catch {
        return {};
      }
    }
    return Object.fromEntries(new URLSearchParams(raw));
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on('data', (chunk: Buffer | string) => {
      const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy?.();
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8').trim();
      if (!text) return resolve({});
      const contentType = String(req?.headers?.['content-type'] || '').toLowerCase();
      if (contentType.includes('application/x-www-form-urlencoded')) {
        return resolve(Object.fromEntries(new URLSearchParams(text)));
      }
      try {
        resolve(JSON.parse(text));
      } catch {
        resolve(Object.fromEntries(new URLSearchParams(text)));
      }
    });

    req.on('error', () => resolve({}));
  });
}

export function sendJson(res: any, statusCode: number, payload: Record<string, any>): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(payload));
}
