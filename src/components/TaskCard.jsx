import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Film,
  Globe,
  Instagram,
  Loader2,
  MapPin,
  Sparkles,
} from 'lucide-react';

const ICON_MAP = {
  'map-pin': MapPin,
  globe: Globe,
  instagram: Instagram,
  film: Film,
};

const ACCENT_STYLES = {
  cyan: {
    iconWrap: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/25 shadow-[0_0_20px_-6px_rgba(34,211,238,0.45)]',
    button:
      'bg-gradient-to-r from-cyan-500 to-sky-500 text-zinc-950 hover:from-cyan-400 hover:to-sky-400 shadow-[0_0_22px_-6px_rgba(34,211,238,0.55)]',
    bar: 'from-cyan-400 to-sky-400',
    ring: 'border-cyan-400/35',
  },
  purple: {
    iconWrap: 'bg-purple-500/15 text-purple-300 border-purple-400/25 shadow-[0_0_20px_-6px_rgba(168,85,247,0.45)]',
    button:
      'bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white hover:from-purple-400 hover:to-fuchsia-400 shadow-[0_0_22px_-6px_rgba(168,85,247,0.55)]',
    bar: 'from-purple-400 to-fuchsia-400',
    ring: 'border-purple-400/35',
  },
  pink: {
    iconWrap: 'bg-pink-500/15 text-pink-300 border-pink-400/25 shadow-[0_0_20px_-6px_rgba(236,72,153,0.45)]',
    button:
      'bg-gradient-to-r from-fuchsia-500 via-pink-500 to-orange-400 text-white hover:brightness-110 shadow-[0_0_22px_-6px_rgba(236,72,153,0.55)]',
    bar: 'from-fuchsia-400 via-pink-400 to-orange-300',
    ring: 'border-pink-400/35',
  },
};

export default function TaskCard({
  task,
  index,
  isCompleted,
  verifyEndAt,
  nowMs,
  onStartTask,
}) {
  const Icon = ICON_MAP[task.icon] || Sparkles;
  const accent = ACCENT_STYLES[task.accent] || ACCENT_STYLES.cyan;

  const isVerifying = !isCompleted && typeof verifyEndAt === 'number' && verifyEndAt > nowMs;
  const remainingMs = isVerifying ? Math.max(0, verifyEndAt - nowMs) : 0;
  const remainingSec = Math.ceil(remainingMs / 1000);
  const totalMs = task.timerSeconds * 1000;
  const verifyProgress = isVerifying
    ? Math.min(100, Math.max(0, ((totalMs - remainingMs) / totalMs) * 100))
    : 0;

  return (
    <article
      className={`glass-card relative overflow-hidden rounded-2xl p-4 transition-all duration-300 ${
        isCompleted
          ? 'border-emerald-400/40 shadow-[0_0_28px_-10px_rgba(16,185,129,0.5)]'
          : isVerifying
            ? `${accent.ring} shadow-[0_0_26px_-10px_rgba(34,211,238,0.35)]`
            : 'hover:border-white/15'
      }`}
    >
      {/* Top row: quest icon, copy, status pill */}
      <div className="flex items-start gap-3.5">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-all duration-300 ${
            isCompleted
              ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300 shadow-[0_0_22px_-4px_rgba(16,185,129,0.65)]'
              : accent.iconWrap
          }`}
        >
          {isCompleted ? (
            <CheckCircle2 className="h-6 w-6 animate-check-pop" />
          ) : (
            <Icon className="h-5 w-5" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
              Quest 0{index + 1}
            </span>

            {isCompleted ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 shadow-[0_0_12px_-3px_rgba(16,185,129,0.5)]">
                <CheckCircle2 className="h-3 w-3" />
                Completed
              </span>
            ) : isVerifying ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cyan-300">
                <Loader2 className="h-3 w-3 animate-spin" />
                {remainingSec}s left
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-zinc-400">
                <Clock className="h-3 w-3 text-zinc-500" />
                {task.timerSeconds}s
              </span>
            )}
          </div>

          <h2 className="mt-1 font-display text-base font-bold leading-snug text-white">
            {task.title}
          </h2>
          <p className="mt-0.5 text-sm leading-relaxed text-zinc-400">
            {task.label}
          </p>
        </div>
      </div>

      {/* Action / Verification / Completed footer */}
      <div className="mt-4">
        {isCompleted ? (
          <div className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300">
            <CheckCircle2 className="h-[18px] w-[18px]" />
            <span>Quest Completed</span>
          </div>
        ) : isVerifying ? (
          <div className="space-y-2">
            <div className="relative flex min-h-[48px] w-full items-center justify-between overflow-hidden rounded-xl border border-white/10 bg-zinc-950/70 px-4 py-3">
              {/* Live fill bar */}
              <div
                className={`absolute inset-y-0 left-0 bg-gradient-to-r ${accent.bar} opacity-20 transition-[width] duration-200 ease-linear`}
                style={{ width: `${verifyProgress}%` }}
              />
              <div className="relative flex items-center gap-2 text-sm font-semibold text-white">
                <Loader2 className="h-4 w-4 animate-spin text-cyan-300" />
                <span>Verifying...</span>
              </div>
              <span className="relative font-mono text-sm font-bold text-cyan-300">
                {String(remainingSec).padStart(2, '0')}s
              </span>
            </div>

            <div className="flex items-center justify-between px-1 text-[11px] text-zinc-400">
              <span>Finish the step &amp; return here</span>
              <a
                href={task.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-cyan-300 underline decoration-cyan-400/40 underline-offset-2 hover:text-cyan-200"
              >
                Re-open link
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        ) : (
          <a
            href={task.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onStartTask(task)}
            className={`group flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold tracking-wide transition-all duration-200 active:scale-[0.98] ${accent.button}`}
          >
            <span>{task.cta || 'Start Quest'}</span>
            <ExternalLink className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        )}
      </div>
    </article>
  );
}
