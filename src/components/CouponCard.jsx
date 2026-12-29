import { useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ShieldCheck,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import config from '../config';
import {
  formatLiveClock,
  formatLiveDate,
  formatMinutesSeconds,
  getRedemptionMs,
  recordRedeemedCoupon,
} from '../utils/promoStorage';

export default function CouponCard({
  couponCode,
  unlockedAt,
  nowMs,
  onConfirmRedeem,
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(couponCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const totalWindowMs = getRedemptionMs();
  const remainingMs = Math.max(0, unlockedAt + totalWindowMs - nowMs);
  const progressPct = Math.min(100, Math.max(0, (remainingMs / totalWindowMs) * 100));
  const isUrgent = remainingMs > 0 && remainingMs <= 3 * 60 * 1000;
  const isCritical = remainingMs > 0 && remainingMs <= 60 * 1000;

  return (
    <>
      <section className="animate-float-in space-y-4">
        {/* Bold anti-screenshot top instruction badge */}
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-4 py-1.5 text-center text-xs font-bold uppercase tracking-[0.14em] text-cyan-200 shadow-[0_0_24px_-4px_rgba(34,211,238,0.5)]">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-80" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
            <span>SHOW THIS SCREEN AT THE COUNTER</span>
          </div>
        </div>

        {/* Animated neon rotating border coupon card */}
        <div className="coupon-neon-frame">
          <div className="relative overflow-hidden rounded-[22px] bg-[#0b0b10] p-5 sm:p-6">
            {/* Animated diagonal holographic security sweep */}
            <div
              className="holo-stripe pointer-events-none absolute inset-y-0 w-1/2 animate-shimmer"
              aria-hidden="true"
            />

            {/* Header row */}
            <div className="relative flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {config.logoUrl ? (
                  <img
                    src={config.logoUrl}
                    alt={config.cafeName}
                    className="h-10 w-auto rounded-lg border border-amber-400/35 object-contain shadow-[0_0_16px_-4px_rgba(245,158,11,0.45)]"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
                    <Ticket className="h-4 w-4" />
                  </div>
                )}
                <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-zinc-200">
                  {config.cafeName}
                </span>
              </div>

              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                LIVE PASS
              </span>
            </div>

            {/* Discount hero */}
            <div className="relative mt-5 text-center">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-purple-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Reward Unlocked</span>
                <Sparkles className="h-3.5 w-3.5" />
              </div>

              <h1 className="mt-2 bg-gradient-to-r from-cyan-300 via-white to-purple-300 bg-clip-text font-display text-4xl font-bold leading-none tracking-tight text-transparent sm:text-[42px]">
                {config.shortDiscount || '10% OFF'}
              </h1>
              <p className="mt-1.5 text-xs font-medium uppercase tracking-[0.18em] text-zinc-400">
                {config.discountText}
              </p>
            </div>

            {/* Ticket divider notches */}
            <div className="relative my-5 flex items-center">
              <div className="h-5 w-5 -ml-7 sm:-ml-8 rounded-full bg-[#09090b] border-r border-white/10" />
              <div className="flex-1 border-t border-dashed border-white/20" />
              <div className="h-5 w-5 -mr-7 sm:-mr-8 rounded-full bg-[#09090b] border-l border-white/10" />
            </div>

            {/* Unique session code box */}
            <div className="relative rounded-2xl border border-white/10 bg-zinc-950/90 px-4 py-4 text-center shadow-inner">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
                Verified Session Code
              </p>
              <p className="mt-1.5 select-all whitespace-nowrap font-mono text-lg font-bold tracking-[0.08em] text-white drop-shadow-[0_0_16px_rgba(34,211,238,0.45)] sm:text-[23px] sm:tracking-[0.11em]">
                {couponCode}
              </p>
              <button
                type="button"
                onClick={handleCopyCode}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/20 active:scale-[0.98]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Code Copied' : 'Copy Code'}</span>
              </button>
            </div>

            {/* Live anti-screenshot clock + date */}
            <div className="relative mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                  <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                  Live Clock
                </div>
                <p className="mt-1 font-mono text-base font-bold tabular-nums text-cyan-200 sm:text-lg">
                  {formatLiveClock(nowMs)}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                  <CalendarDays className="h-3 w-3 text-purple-300" />
                  Today&apos;s Date
                </div>
                <p className="mt-1 truncate font-mono text-sm font-bold text-zinc-100">
                  {formatLiveDate(nowMs)}
                </p>
              </div>
            </div>

            {/* 15-Minute Redemption Countdown */}
            <div className="relative mt-4 rounded-xl border border-white/10 bg-zinc-950/75 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
                  <Clock
                    className={`h-3.5 w-3.5 ${
                      isCritical
                        ? 'text-rose-400 animate-pulse'
                        : isUrgent
                          ? 'text-amber-300'
                          : 'text-cyan-300'
                    }`}
                  />
                  Expires In
                </span>
                <span
                  className={`font-mono text-lg font-bold tabular-nums ${
                    isCritical
                      ? 'text-rose-400'
                      : isUrgent
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                  }`}
                >
                  {formatMinutesSeconds(remainingMs)}
                </span>
              </div>

              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  className={`h-full rounded-full transition-[width] duration-500 ease-linear ${
                    isCritical
                      ? 'bg-gradient-to-r from-rose-500 to-orange-400'
                      : isUrgent
                        ? 'bg-gradient-to-r from-amber-400 to-orange-400'
                        : 'bg-gradient-to-r from-cyan-400 via-emerald-400 to-purple-400'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <p className="mt-2 text-center text-xs text-zinc-400">
                Screenshots are not valid. Staff verifies the ticking clock.
              </p>
            </div>
          </div>
        </div>

        {/* Completed summary pill */}
        <div className="flex items-center justify-center gap-2 text-xs font-medium text-emerald-300/90">
          <CheckCircle2 className="h-4 w-4" />
          <span>
            {config.tasks.length}/{config.tasks.length} Quests Completed
          </span>
        </div>

        {/* Staff Redemption Trigger */}
        <button
          type="button"
          onClick={() => setShowConfirm(true)}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-zinc-900/80 px-4 py-3.5 text-sm font-bold text-zinc-100 transition-all hover:border-purple-400/50 hover:bg-zinc-800/90 active:scale-[0.98]"
        >
          <ShieldCheck className="h-[18px] w-[18px] text-purple-300" />
          <span>Mark as Redeemed (Staff Only)</span>
        </button>

        <p className="text-center text-xs text-zinc-400">
          Hand your phone to counter staff or tap after the discount is applied.
          Next reward unlocks after {config.cooldownHours} hours.
        </p>
      </section>

      {/* Sleek in-app confirmation modal */}
      {showConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="redeem-modal-title"
          onClick={() => setShowConfirm(false)}
        >
          <div
            className="glass-card animate-float-in w-full max-w-sm rounded-3xl border border-white/15 bg-zinc-950/95 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                aria-label="Close confirmation dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <h3
              id="redeem-modal-title"
              className="mt-4 font-display text-lg font-bold text-white"
            >
              Confirm Staff Redemption
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
              Are you sure you want to mark code{' '}
              <span className="font-mono font-bold text-cyan-300">
                {couponCode}
              </span>{' '}
              as redeemed? This action cannot be undone and starts the{' '}
              {config.cooldownHours}-hour cooldown on this phone.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="min-h-[46px] rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-zinc-200 transition-colors hover:bg-white/10 active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirm(false);
                  recordRedeemedCoupon(couponCode);
                  onConfirmRedeem();
                }}
                className="min-h-[46px] rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2.5 text-sm font-bold text-zinc-950 shadow-[0_0_20px_-5px_rgba(16,185,129,0.55)] transition-all hover:brightness-110 active:scale-[0.98]"
              >
                Confirm Used
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
