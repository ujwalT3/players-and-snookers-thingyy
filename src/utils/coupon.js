/**
 * Shared Offline-Verifiable Signed Coupon Utility (V1)
 * Must stay identical to `src/lib/coupon.ts` in the Players & Snookers Desktop App.
 *
 * Format: <PREFIX>-XXXX-XXXX-XXXX (12 Base32 chars = 60 bits)
 *   - 24 bits: issuedAt minute index since 2026-01-01T00:00:00Z (~31.9 years)
 *   -  2 bits: TTL tier (0=15m, 1=24h, 2=7d, 3=30d)
 *   - 10 bits: random nonce (1,024 unique codes per minute)
 *   - 24 bits: HMAC-SHA256 signature tag (1 in 16,777,216 forgery odds)
 */

export const COUPON_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const DEFAULT_COUPON_PREFIX = 'GG10';
export const DEFAULT_COUPON_SECRET = 'PS-PLAYERS-SNOOKERS-10OFF-2026-V1';
export const DEFAULT_DISCOUNT_PERCENT = 10;
export const DEFAULT_GRACE_MINUTES = 5;

// 2026-01-01T00:00:00.000Z
const EPOCH_MS = Date.UTC(2026, 0, 1, 0, 0, 0);
const MINUTE_MS = 60 * 1000;
const MAX_SLOT = 0xffffff; // 24 bits (~31.9 years)
const MAX_NONCE = 0x3ff; // 10 bits (0..1023)
const MAX_FUTURE_SKEW_MS = 5 * MINUTE_MS;

export const COUPON_TTL_TIERS = [
  { tier: 0, label: '15 min', minutes: 15, description: 'Live pass (site default)' },
  { tier: 1, label: '24 hours', minutes: 24 * 60, description: 'Valid for 1 day' },
  { tier: 2, label: '7 days', minutes: 7 * 24 * 60, description: 'Valid for 1 week' },
  { tier: 3, label: '30 days', minutes: 30 * 24 * 60, description: 'Valid for 1 month' },
];

// --- Pure-JS Synchronous SHA-256 & HMAC-SHA256 ---
const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

function rotr(value, bits) {
  return (value >>> bits) | (value << (32 - bits));
}

function utf8ToBytes(str) {
  const bytes = [];
  for (let i = 0; i < str.length; i += 1) {
    let code = str.charCodeAt(i);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code < 0xd800 || code >= 0xe000) {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    } else {
      i += 1;
      code = 0x10000 + (((code & 0x3ff) << 10) | (str.charCodeAt(i) & 0x3ff));
      bytes.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f)
      );
    }
  }
  return bytes;
}

export function sha256Bytes(inputBytes) {
  const bytes = inputBytes.slice();
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);

  const highBits = Math.floor(bitLen / 0x100000000);
  const lowBits = bitLen >>> 0;
  bytes.push(
    (highBits >>> 24) & 0xff,
    (highBits >>> 16) & 0xff,
    (highBits >>> 8) & 0xff,
    highBits & 0xff,
    (lowBits >>> 24) & 0xff,
    (lowBits >>> 16) & 0xff,
    (lowBits >>> 8) & 0xff,
    lowBits & 0xff
  );

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Array(64);
  for (let i = 0; i < bytes.length; i += 64) {
    for (let j = 0; j < 16; j += 1) {
      const idx = i + j * 4;
      w[j] =
        ((bytes[idx] << 24) |
          (bytes[idx + 1] << 16) |
          (bytes[idx + 2] << 8) |
          bytes[idx + 3]) >>>
        0;
    }
    for (let j = 16; j < 64; j += 1) {
      const s0 = (rotr(w[j - 15], 7) ^ rotr(w[j - 15], 18) ^ (w[j - 15] >>> 3)) >>> 0;
      const s1 = (rotr(w[j - 2], 17) ^ rotr(w[j - 2], 19) ^ (w[j - 2] >>> 10)) >>> 0;
      w[j] = (w[j - 16] + s0 + w[j - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let j = 0; j < 64; j += 1) {
      const S1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
      const ch = ((e & f) ^ (~e & g)) >>> 0;
      const temp1 = (h + S1 + ch + SHA256_K[j] + w[j]) >>> 0;
      const S0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
      const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  const out = [];
  for (const word of [h0, h1, h2, h3, h4, h5, h6, h7]) {
    out.push((word >>> 24) & 0xff, (word >>> 16) & 0xff, (word >>> 8) & 0xff, word & 0xff);
  }
  return out;
}

export function hmacSha256Bytes(keyStr, msgStr) {
  let keyBytes = utf8ToBytes(keyStr);
  if (keyBytes.length > 64) keyBytes = sha256Bytes(keyBytes);
  while (keyBytes.length < 64) keyBytes.push(0);

  const oKeyPad = keyBytes.map((b) => b ^ 0x5c);
  const iKeyPad = keyBytes.map((b) => b ^ 0x36);
  const inner = sha256Bytes(iKeyPad.concat(utf8ToBytes(msgStr)));
  return sha256Bytes(oKeyPad.concat(inner));
}

function cleanPrefix(prefix = DEFAULT_COUPON_PREFIX) {
  const cleaned = String(prefix || DEFAULT_COUPON_PREFIX)
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  return cleaned || DEFAULT_COUPON_PREFIX;
}

function computeSignature24(prefix, slot, ttlTier, nonce, secret) {
  const key = String(secret || DEFAULT_COUPON_SECRET).trim() || DEFAULT_COUPON_SECRET;
  const payload = `PS-COUPON-V1|${prefix}|${slot}|${ttlTier}|${nonce}`;
  const mac = hmacSha256Bytes(key, payload);
  return ((mac[0] << 16) | (mac[1] << 8) | mac[2]) >>> 0;
}

function encodeBase32_30(val) {
  let out = '';
  for (let shift = 25; shift >= 0; shift -= 5) {
    out += COUPON_ALPHABET[(val >>> shift) & 0x1f];
  }
  return out;
}

function decodeBase32_30(chars) {
  let val = 0;
  for (let i = 0; i < 6; i += 1) {
    const idx = COUPON_ALPHABET.indexOf(chars[i]);
    if (idx < 0) return -1;
    val = ((val << 5) | idx) >>> 0;
  }
  return val >>> 0;
}

function randomNonce() {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(2);
    window.crypto.getRandomValues(bytes);
    return ((bytes[0] << 8) | bytes[1]) & MAX_NONCE;
  }
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    const bytes = new Uint8Array(2);
    globalThis.crypto.getRandomValues(bytes);
    return ((bytes[0] << 8) | bytes[1]) & MAX_NONCE;
  }
  return Math.floor(Math.random() * (MAX_NONCE + 1));
}

export function normalizeCouponCode(raw) {
  return String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

export function formatCouponCode(prefix, body12) {
  return `${prefix}-${body12.slice(0, 4)}-${body12.slice(4, 8)}-${body12.slice(8, 12)}`;
}

export function getTtlTierInfo(ttlTier) {
  return COUPON_TTL_TIERS.find((item) => item.tier === ttlTier) || COUPON_TTL_TIERS[0];
}

export function generateSignedCouponCode({
  prefix = DEFAULT_COUPON_PREFIX,
  secret = DEFAULT_COUPON_SECRET,
  ttlTier = 0,
  issuedAtMs = Date.now(),
  nonce = randomNonce(),
} = {}) {
  const safePrefix = cleanPrefix(prefix);
  const safeTier = Math.max(0, Math.min(3, Number(ttlTier) || 0));
  const rawSlot = Math.floor((issuedAtMs - EPOCH_MS) / MINUTE_MS);
  const slot = Math.max(0, Math.min(MAX_SLOT, rawSlot));
  const safeNonce = Number(nonce) & MAX_NONCE;

  const sig = computeSignature24(safePrefix, slot, safeTier, safeNonce, secret);

  const hi = (((slot & MAX_SLOT) << 6) | ((safeTier & 0x3) << 4) | ((safeNonce >>> 6) & 0xf)) >>> 0;
  const lo = (((safeNonce & 0x3f) << 24) | (sig & 0xffffff)) >>> 0;

  const body = encodeBase32_30(hi) + encodeBase32_30(lo);
  return formatCouponCode(safePrefix, body);
}

export function verifySignedCouponCode(
  rawCode,
  {
    prefix = DEFAULT_COUPON_PREFIX,
    secret = DEFAULT_COUPON_SECRET,
    graceMinutes = DEFAULT_GRACE_MINUTES,
    nowMs = Date.now(),
    allowExpired = false,
  } = {}
) {
  const safePrefix = cleanPrefix(prefix);
  const compact = normalizeCouponCode(rawCode);

  if (!compact) {
    return { valid: false, reason: 'Please enter a coupon code.' };
  }

  if (!compact.startsWith(safePrefix)) {
    return {
      valid: false,
      reason: `Coupon must start with ${safePrefix}-.`,
    };
  }

  const body = compact.slice(safePrefix.length);
  if (body.length !== 12) {
    return {
      valid: false,
      reason: `Invalid format. Expected ${safePrefix}-XXXX-XXXX-XXXX.`,
    };
  }

  const hi = decodeBase32_30(body.slice(0, 6));
  const lo = decodeBase32_30(body.slice(6, 12));
  if (hi < 0 || lo < 0) {
    return {
      valid: false,
      reason: 'Coupon contains invalid characters (note: no 0, 1, O, or I).',
    };
  }

  const slot = (hi >>> 6) & MAX_SLOT;
  const ttlTier = (hi >>> 4) & 0x3;
  const nonce = (((hi & 0xf) << 6) | ((lo >>> 24) & 0x3f)) & MAX_NONCE;
  const sig = lo & 0xffffff;

  const expectedSig = computeSignature24(safePrefix, slot, ttlTier, nonce, secret);
  if (sig !== expectedSig) {
    return {
      valid: false,
      reason: 'Invalid or tampered coupon code.',
    };
  }

  const issuedAtMs = EPOCH_MS + slot * MINUTE_MS;
  const tierInfo = getTtlTierInfo(ttlTier);
  const extraGraceMs = ttlTier === 0 ? Math.max(0, Number(graceMinutes) || 0) * MINUTE_MS : 0;
  const baseExpiresAtMs = issuedAtMs + tierInfo.minutes * MINUTE_MS;
  const expiresAtMs = baseExpiresAtMs + extraGraceMs;
  const normalizedCode = formatCouponCode(safePrefix, body);

  if (issuedAtMs - nowMs > MAX_FUTURE_SKEW_MS) {
    return {
      valid: false,
      code: normalizedCode,
      issuedAtMs,
      expiresAtMs,
      ttlTier,
      ttlLabel: tierInfo.label,
      reason: 'Coupon issue time is in the future. Check device clock.',
    };
  }

  const isExpired = nowMs > expiresAtMs;
  if (isExpired && !allowExpired) {
    const minsAgo = Math.max(1, Math.round((nowMs - baseExpiresAtMs) / MINUTE_MS));
    return {
      valid: false,
      expired: true,
      code: normalizedCode,
      issuedAtMs,
      expiresAtMs,
      ttlTier,
      ttlLabel: tierInfo.label,
      reason:
        minsAgo >= 60
          ? `Coupon expired ${Math.round(minsAgo / 60)}h ago.`
          : `Coupon expired ${minsAgo} min ago.`,
    };
  }

  return {
    valid: true,
    expired: isExpired,
    code: normalizedCode,
    issuedAtMs,
    expiresAtMs,
    baseExpiresAtMs,
    ttlTier,
    ttlLabel: tierInfo.label,
    discountPercent: DEFAULT_DISCOUNT_PERCENT,
  };
}

export function isSignedCouponFormat(rawCode, prefix = DEFAULT_COUPON_PREFIX) {
  const safePrefix = cleanPrefix(prefix);
  const compact = normalizeCouponCode(rawCode);
  if (!compact.startsWith(safePrefix)) return false;
  const body = compact.slice(safePrefix.length);
  if (body.length !== 12) return false;
  return decodeBase32_30(body.slice(0, 6)) >= 0 && decodeBase32_30(body.slice(6, 12)) >= 0;
}
