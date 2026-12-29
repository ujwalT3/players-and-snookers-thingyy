import config from '../config';

const STORAGE_KEY = 'gaming_cafe_promo_state_v1';

export const DEFAULT_STATE = {
  version: 1,
  completedTaskIds: [],
  verifyingTasks: {}, // { [taskId]: endTimestampMs }
  couponCode: null,
  unlockedAt: null,
  redeemedAt: null,
};

export function generateCouponCode(prefix = config.couponPrefix) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';

  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(4);
    window.crypto.getRandomValues(bytes);
    for (let i = 0; i < 4; i += 1) {
      suffix += alphabet[bytes[i] % alphabet.length];
    }
  } else {
    for (let i = 0; i < 4; i += 1) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }

  const cleanPrefix = (prefix || 'GG10').trim().toUpperCase();
  return `${cleanPrefix}-${suffix}`;
}

export function getCooldownMs() {
  return config.cooldownHours * 60 * 60 * 1000;
}

export function getRedemptionMs() {
  return config.redemptionMinutes * 60 * 1000;
}

/**
 * Returns the timestamp that anchors the 24-hour cooldown window.
 * Uses redeemedAt if already redeemed, otherwise unlockedAt.
 */
export function getCooldownAnchor(state) {
  return state?.redeemedAt || state?.unlockedAt || null;
}

export function loadPromoState() {
  if (typeof window === 'undefined') return { ...DEFAULT_STATE };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1) return { ...DEFAULT_STATE };

    // Auto-reset if the 24-hour cooldown has elapsed
    const anchor = getCooldownAnchor(parsed);
    if (anchor && Date.now() - anchor >= getCooldownMs()) {
      window.localStorage.removeItem(STORAGE_KEY);
      return { ...DEFAULT_STATE };
    }

    const validIds = new Set(config.tasks.map((t) => t.id));
    const completedTaskIds = Array.isArray(parsed.completedTaskIds)
      ? [...new Set(parsed.completedTaskIds.filter((id) => validIds.has(id)))]
      : [];

    const verifyingTasks = {};
    if (parsed.verifyingTasks && typeof parsed.verifyingTasks === 'object') {
      for (const [id, endAt] of Object.entries(parsed.verifyingTasks)) {
        if (validIds.has(id) && typeof endAt === 'number' && Number.isFinite(endAt)) {
          verifyingTasks[id] = endAt;
        }
      }
    }

    return {
      version: 1,
      completedTaskIds,
      verifyingTasks,
      couponCode: typeof parsed.couponCode === 'string' ? parsed.couponCode : null,
      unlockedAt: typeof parsed.unlockedAt === 'number' ? parsed.unlockedAt : null,
      redeemedAt: typeof parsed.redeemedAt === 'number' ? parsed.redeemedAt : null,
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function savePromoState(state) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function clearPromoState() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function formatMinutesSeconds(ms) {
  const clamped = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatCooldownDuration(ms) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export function formatLiveClock(nowMs) {
  return new Date(nowMs).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

export function formatLiveDate(nowMs) {
  return new Date(nowMs).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
