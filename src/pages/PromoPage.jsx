import { useCallback, useEffect, useMemo, useState } from 'react';
import { Gamepad2, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import config from '../config';
import AmbientBackground from '../components/AmbientBackground';
import TaskCard from '../components/TaskCard';
import CouponCard from '../components/CouponCard';
import CooldownCard from '../components/CooldownCard';
import {
  DEFAULT_STATE,
  clearPromoState,
  generateCouponCode,
  getCooldownAnchor,
  getCooldownMs,
  getRedemptionMs,
  loadPromoState,
  savePromoState,
} from '../utils/promoStorage';

export default function PromoPage() {
  const [promo, setPromo] = useState(() => loadPromoState());
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Tick every 250ms so verification countdowns and live clock stay crisp
  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const intervalId = window.setInterval(tick, 250);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Persist every state change to localStorage
  useEffect(() => {
    savePromoState(promo);
  }, [promo]);

  // Auto-finalize verifying tasks once their end timestamp is reached,
  // auto-unlock the coupon when all tasks are complete, and auto-clear after 24h cooldown.
  useEffect(() => {
    const anchor = getCooldownAnchor(promo);
    if (anchor && nowMs - anchor >= getCooldownMs()) {
      clearPromoState();
      setPromo({ ...DEFAULT_STATE });
      return;
    }

    const verifyingEntries = Object.entries(promo.verifyingTasks || {});
    if (verifyingEntries.length === 0) {
      // Safety check: if all tasks are already completed without a coupon code, unlock now
      if (
        promo.completedTaskIds.length >= config.tasks.length &&
        !promo.unlockedAt
      ) {
        const now = Date.now();
        setPromo((prev) => ({
          ...prev,
          couponCode: prev.couponCode || generateCouponCode(config.couponPrefix, { issuedAtMs: prev.unlockedAt || now }),
          unlockedAt: prev.unlockedAt || now,
        }));
      }
      return;
    }

    const newlyCompleted = [];
    const stillVerifying = {};

    for (const [taskId, endAt] of verifyingEntries) {
      if (nowMs >= endAt) {
        newlyCompleted.push(taskId);
      } else {
        stillVerifying[taskId] = endAt;
      }
    }

    if (newlyCompleted.length > 0) {
      setPromo((prev) => {
        const mergedCompleted = [
          ...new Set([...prev.completedTaskIds, ...newlyCompleted]),
        ];
        const allDone = config.tasks.every((t) => mergedCompleted.includes(t.id));

        const now = Date.now();
        return {
          ...prev,
          completedTaskIds: mergedCompleted,
          verifyingTasks: stillVerifying,
          couponCode: allDone
            ? prev.couponCode || generateCouponCode(config.couponPrefix, { issuedAtMs: prev.unlockedAt || now })
            : prev.couponCode,
          unlockedAt: allDone ? prev.unlockedAt || now : prev.unlockedAt,
        };
      });
    }
  }, [nowMs, promo]);

  const handleStartTask = useCallback((task) => {
    const endAt = Date.now() + task.timerSeconds * 1000;
    setPromo((prev) => {
      if (prev.completedTaskIds.includes(task.id)) return prev;
      if (prev.verifyingTasks[task.id] && prev.verifyingTasks[task.id] > Date.now()) {
        return prev;
      }
      return {
        ...prev,
        verifyingTasks: {
          ...prev.verifyingTasks,
          [task.id]: endAt,
        },
      };
    });
  }, []);

  const handleConfirmRedeem = useCallback(() => {
    setPromo((prev) => ({
      ...prev,
      redeemedAt: Date.now(),
    }));
  }, []);

  const completedCount = useMemo(
    () => config.tasks.filter((t) => promo.completedTaskIds.includes(t.id)).length,
    [promo.completedTaskIds]
  );
  const totalTasks = config.tasks.length;
  const progressPct = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  // Determine current screen view
  const viewMode = useMemo(() => {
    if (promo.redeemedAt) return 'cooldown_redeemed';
    if (promo.unlockedAt) {
      const isExpired = nowMs >= promo.unlockedAt + getRedemptionMs();
      return isExpired ? 'cooldown_expired' : 'coupon';
    }
    return 'quests';
  }, [promo.redeemedAt, promo.unlockedAt, nowMs]);

  return (
    <div className="relative flex min-h-[100dvh] flex-col overflow-x-hidden px-4 pb-10 pt-6 sm:pt-10">
      <AmbientBackground />

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col">
        {/* Top brand bar */}
        <header className="mb-6 text-center">
          {viewMode === 'quests' ? (
            <div className="flex flex-col items-center">
              {config.logoUrl ? (
                <div className="relative overflow-hidden rounded-2xl border border-amber-400/35 bg-zinc-950/90 p-1 shadow-[0_0_32px_-8px_rgba(245,158,11,0.45),0_0_40px_-14px_rgba(34,211,238,0.35)]">
                  <img
                    src={config.logoUrl}
                    alt={config.cafeName}
                    className="h-28 w-auto rounded-xl object-contain sm:h-32"
                  />
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-zinc-900/70 px-3.5 py-1.5 backdrop-blur-md">
                  <Gamepad2 className="h-4 w-4 text-cyan-300" />
                  <span className="font-display text-xs font-bold uppercase tracking-[0.2em] text-zinc-100">
                    {config.cafeName}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="inline-flex items-center gap-2.5 rounded-full border border-amber-400/25 bg-zinc-900/75 px-3.5 py-1.5 backdrop-blur-md">
              {config.logoUrl ? (
                <img
                  src={config.logoUrl}
                  alt={config.cafeName}
                  className="h-6 w-auto rounded-md object-contain"
                />
              ) : (
                <Gamepad2 className="h-4 w-4 text-cyan-300" />
              )}
              <span className="font-display text-xs font-bold uppercase tracking-[0.18em] text-zinc-100">
                {config.cafeName}
              </span>
            </div>
          )}

          {viewMode === 'quests' && (
            <div className="mt-5 animate-float-in">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-purple-200">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{config.tagline}</span>
              </div>

              <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
                Unlock{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-purple-400 bg-clip-text text-transparent">
                  {config.shortDiscount || '10% OFF'}
                </span>
              </h1>
              <p className="mt-1.5 text-sm text-zinc-400">
                {config.discountText} — complete {totalTasks} quick quests below.
              </p>

              {/* Progress Bar Card */}
              <div className="glass-card mt-5 rounded-2xl p-4 text-left">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-200">
                    <Zap className="h-3.5 w-3.5 text-cyan-300" />
                    {completedCount}/{totalTasks} Quests Completed
                  </span>
                  <span className="font-mono font-bold text-cyan-300">
                    {progressPct}%
                  </span>
                </div>

                <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-zinc-800/90">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-purple-500 shadow-[0_0_14px_rgba(34,211,238,0.65)] transition-all duration-500 ease-out"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div
                  className="mt-2.5 grid gap-1.5"
                  style={{
                    gridTemplateColumns: `repeat(${totalTasks}, minmax(0, 1fr))`,
                  }}
                >
                  {config.tasks.map((task, idx) => {
                    const done = promo.completedTaskIds.includes(task.id);
                    const verifying =
                      !done &&
                      typeof promo.verifyingTasks[task.id] === 'number' &&
                      promo.verifyingTasks[task.id] > nowMs;
                    return (
                      <div
                        key={task.id}
                        className={`h-1 rounded-full transition-all duration-300 ${
                          done
                            ? 'bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.7)]'
                            : verifying
                              ? 'bg-cyan-400/80 animate-pulse'
                              : 'bg-white/10'
                        }`}
                        aria-label={`Quest ${idx + 1} ${done ? 'completed' : verifying ? 'verifying' : 'pending'}`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </header>

        {/* Main view */}
        {viewMode === 'quests' && (
          <section className="space-y-3.5" aria-label="Unlock Quests">
            {config.tasks.map((task, index) => (
              <TaskCard
                key={task.id}
                task={task}
                index={index}
                isCompleted={promo.completedTaskIds.includes(task.id)}
                verifyEndAt={promo.verifyingTasks[task.id]}
                nowMs={nowMs}
                onStartTask={handleStartTask}
              />
            ))}

            <div className="flex items-center justify-center gap-2 pt-2 text-center text-xs text-zinc-400">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
              <span>Progress saves automatically if you refresh.</span>
            </div>
          </section>
        )}

        {viewMode === 'coupon' && (
          <CouponCard
            couponCode={promo.couponCode}
            unlockedAt={promo.unlockedAt}
            nowMs={nowMs}
            onConfirmRedeem={handleConfirmRedeem}
          />
        )}

        {viewMode === 'cooldown_redeemed' && (
          <CooldownCard
            reason="redeemed"
            couponCode={promo.couponCode}
            anchorTimestamp={promo.redeemedAt}
            nowMs={nowMs}
          />
        )}

        {viewMode === 'cooldown_expired' && (
          <CooldownCard
            reason="expired"
            couponCode={promo.couponCode}
            anchorTimestamp={promo.unlockedAt}
            nowMs={nowMs}
          />
        )}
      </main>
    </div>
  );
}
