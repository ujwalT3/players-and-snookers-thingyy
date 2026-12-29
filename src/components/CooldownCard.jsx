import { CheckCircle2, Clock, Gamepad2, TimerReset } from 'lucide-react';
import config from '../config';
import {
  formatCooldownDuration,
  formatLiveDate,
  getCooldownMs,
} from '../utils/promoStorage';

export default function CooldownCard({
  reason, // 'redeemed' | 'expired'
  couponCode,
  anchorTimestamp,
  nowMs,
}) {
  const isRedeemed = reason === 'redeemed';
  const remainingMs = Math.max(0, anchorTimestamp + getCooldownMs() - nowMs);
  const usedTimeText = new Date(anchorTimestamp).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <section className="animate-float-in">
      <div className="glass-card rounded-3xl p-6 text-center">
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border ${
            isRedeemed
              ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300 shadow-[0_0_30px_-8px_rgba(16,185,129,0.65)]'
              : 'border-amber-400/35 bg-amber-500/15 text-amber-300 shadow-[0_0_30px_-8px_rgba(245,158,11,0.55)]'
          }`}
        >
          {isRedeemed ? (
            <CheckCircle2 className="h-8 w-8" />
          ) : (
            <Clock className="h-8 w-8" />
          )}
        </div>

        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-300">
          <Gamepad2 className="h-3.5 w-3.5 text-cyan-300" />
          {isRedeemed ? 'Reward Redeemed' : 'Window Expired'}
        </span>

        <h1 className="mt-3 font-display text-2xl font-bold leading-tight text-white">
          Come back tomorrow for another reward!
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          {isRedeemed
            ? `Your ${config.shortDiscount || '10% OFF'} coupon has already been redeemed on this phone.`
            : `Your ${config.redemptionMinutes}-minute redemption window ended before it was redeemed at the counter.`}{' '}
          Each phone can unlock one coupon every {config.cooldownHours} hours.
        </p>

        {/* Next claim countdown */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-zinc-950/80 p-4">
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
            <TimerReset className="h-3.5 w-3.5 text-purple-300" />
            <span>Next Reward Unlocks In</span>
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-cyan-300">
            {formatCooldownDuration(remainingMs)}
          </p>
        </div>

        {/* Receipt details */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/5 bg-white/[0.03] px-3.5 py-2.5 text-xs text-zinc-400">
          <span>
            Code:{' '}
            <strong className="font-mono text-zinc-200">
              {couponCode || '—'}
            </strong>
          </span>
          <span>
            {formatLiveDate(anchorTimestamp)} · {usedTimeText}
          </span>
        </div>
      </div>
    </section>
  );
}
