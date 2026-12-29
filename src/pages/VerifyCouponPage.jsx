import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Ticket,
} from 'lucide-react';
import config from '../config';
import AmbientBackground from '../components/AmbientBackground';
import { COUPON_TTL_TIERS } from '../utils/coupon';
import {
  formatLiveDate,
  generateCouponCode,
  isCouponLocallyRedeemed,
  recordRedeemedCoupon,
  verifyCouponCode,
} from '../utils/promoStorage';

export default function VerifyCouponPage() {
  const [inputCode, setInputCode] = useState('');
  const [result, setResult] = useState(null);
  const [ttlTier, setTtlTier] = useState(1); // default 24h for staff-issued coupons
  const [generated, setGenerated] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleVerify = (e) => {
    e?.preventDefault();
    const check = verifyCouponCode(inputCode);
    const localUsed = check.code ? isCouponLocallyRedeemed(check.code) : null;
    if (check.valid && localUsed) {
      setResult({
        ...check,
        valid: false,
        alreadyUsed: true,
        usedAt: localUsed.redeemedAt,
        reason: `Coupon already redeemed on this device (${formatLiveDate(localUsed.redeemedAt)}).`,
      });
      return;
    }
    setResult(check);
  };

  const handleMarkUsed = () => {
    if (!result?.code) return;
    recordRedeemedCoupon(result.code);
    setResult({
      ...result,
      valid: false,
      alreadyUsed: true,
      usedAt: Date.now(),
      reason: 'Marked as redeemed on this device.',
    });
  };

  const handleGenerate = () => {
    const issuedAtMs = Date.now();
    const code = generateCouponCode(config.couponPrefix, { ttlTier, issuedAtMs });
    const info = verifyCouponCode(code, { nowMs: issuedAtMs });
    setGenerated({
      code,
      issuedAtMs,
      expiresAtMs: info.baseExpiresAtMs,
      ttlLabel: info.ttlLabel,
    });
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!generated?.code) return;
    try {
      await navigator.clipboard.writeText(generated.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="relative min-h-[100dvh] px-4 pb-12 pt-6 sm:pt-10">
      <AmbientBackground />

      <main className="mx-auto w-full max-w-lg space-y-5">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-zinc-900/75 px-3.5 py-2 text-sm font-medium text-zinc-200 backdrop-blur-md hover:border-cyan-400/40"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Promo Page</span>
          </Link>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-cyan-300">
            Staff Tools
          </span>
        </div>

        {/* Verify Coupon Card */}
        <section className="glass-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white">Verify Coupon</h1>
              <p className="text-sm text-zinc-400">
                Accepts valid signed {config.couponPrefix} ({config.discountPercent}% OFF) codes
              </p>
            </div>
          </div>

          <form onSubmit={handleVerify} className="mt-5 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value.toUpperCase())}
              placeholder={`${config.couponPrefix}-XXXX-XXXX-XXXX`}
              className="flex-1 rounded-xl border border-white/15 bg-zinc-950/90 px-4 py-3 font-mono text-base font-semibold tracking-wider text-white placeholder:text-zinc-500 focus:border-cyan-400/60 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:brightness-110 active:scale-[0.98]"
            >
              Verify
            </button>
          </form>

          {result && (
            <div
              className={`mt-4 rounded-2xl border p-4 ${
                result.valid
                  ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100'
                  : 'border-rose-400/40 bg-rose-500/10 text-rose-100'
              }`}
            >
              <div className="flex items-start gap-3">
                {result.valid ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                ) : (
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
                )}
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-bold">
                    {result.valid
                      ? `Valid Coupon — ${config.discountPercent}% OFF`
                      : result.alreadyUsed
                        ? 'Already Redeemed'
                        : 'Coupon Rejected'}
                  </p>
                  {result.code && (
                    <p className="font-mono text-sm font-semibold text-white">{result.code}</p>
                  )}
                  {result.reason && <p className="text-sm opacity-90">{result.reason}</p>}
                  {result.issuedAtMs && (
                    <p className="text-xs opacity-75">
                      Issued: {new Date(result.issuedAtMs).toLocaleString()} · Window: {result.ttlLabel}
                    </p>
                  )}
                  {result.valid && (
                    <button
                      type="button"
                      onClick={handleMarkUsed}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Mark Used on This Device
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Generate Coupon Card */}
        <section className="glass-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-purple-400/30 bg-purple-500/15 text-purple-300">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white">Generate Coupon</h2>
              <p className="text-sm text-zinc-400">
                Create a valid signed {config.shortDiscount} coupon accepted by the desktop app
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {COUPON_TTL_TIERS.map((tier) => (
              <button
                key={tier.tier}
                type="button"
                onClick={() => setTtlTier(tier.tier)}
                className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                  ttlTier === tier.tier
                    ? 'border-purple-400/60 bg-purple-500/20 text-purple-100'
                    : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                }`}
              >
                {tier.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 to-fuchsia-500 px-4 py-3 text-sm font-bold text-white transition hover:brightness-110 active:scale-[0.98]"
          >
            <Sparkles className="h-4 w-4" />
            <span>Generate Valid {config.discountPercent}% Coupon</span>
          </button>

          {generated && (
            <div className="mt-4 rounded-2xl border border-white/15 bg-zinc-950/90 p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                Valid for {generated.ttlLabel}
              </p>
              <p className="mt-1.5 select-all font-mono text-lg font-bold tracking-[0.1em] text-cyan-200 sm:text-2xl">
                {generated.code}
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Expires: {new Date(generated.expiresAtMs).toLocaleString()}
              </p>
              <button
                type="button"
                onClick={handleCopy}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Code'}</span>
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
