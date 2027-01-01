/**
 * Security and Data Sanitization Utility
 * Guards against XSS, CSV formula injection, unsafe URL schemes, malformed inputs, and submission spam.
 */

/**
 * Strips script tags, HTML tags, and dangerous characters from user input strings
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[<>]/g, '') // remove angle brackets to prevent HTML injection
    .replace(/javascript:/gi, '') // strip pseudo-protocols
    .replace(/on\w+=/gi, '') // strip inline event handlers
    .trim();
}

/**
 * Escapes text for safe HTML contexts when needed
 */
export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Safely encodes a CSV cell and neutralizes spreadsheet formula injection (=, +, -, @, tab, CR)
 */
export function escapeCsvCell(value: unknown): string {
  let str = String(value ?? '').replace(/\r?\n/g, ' ');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Allows only safe image URLs: https://, http://, relative /paths, or raster base64 data images.
 * Blocks javascript:, vbscript:, data:text/html, and data:image/svg+xml.
 */
export function isSafeImageUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(trimmed)) {
    return true;
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return !trimmed.includes('javascript:');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Validates and normalizes 10-digit Indian phone numbers
 * Accepts: 9876543210, +919876543210, 09876543210, 98765-43210
 */
export function validateAndCleanPhone(phone: string): { isValid: boolean; cleaned: string } {
  if (!phone) return { isValid: false, cleaned: '' };
  
  // Extract all digits
  const digits = phone.replace(/\D/g, '');
  
  // If starts with 91 and has 12 digits, strip country code
  let clean10 = digits;
  if (digits.length === 12 && digits.startsWith('91')) {
    clean10 = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    clean10 = digits.slice(1);
  }

  // Indian mobile numbers start with 6, 7, 8, or 9 and are exactly 10 digits
  const isValid = /^[6-9]\d{9}$/.test(clean10);
  
  return {
    isValid,
    cleaned: clean10
  };
}

/**
 * Safe email validator
 */
export function validateEmail(email: string): boolean {
  if (!email) return false;
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email.trim());
}

/**
 * Prevent rapid double submissions within a debounce window
 */
const submissionLocks = new Set<string>();

export function acquireSubmissionLock(key: string, lockDurationMs = 2500): boolean {
  if (submissionLocks.has(key)) {
    return false; // Already locked
  }
  submissionLocks.add(key);
  setTimeout(() => {
    submissionLocks.delete(key);
  }, lockDurationMs);
  return true;
}
