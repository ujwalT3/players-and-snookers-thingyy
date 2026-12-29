import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Gamepad2,
  Printer,
  QrCode,
  Sparkles,
} from 'lucide-react';
import config from '../config';
import AmbientBackground from '../components/AmbientBackground';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export default function QrPosterPage() {
  const [exportMode, setExportMode] = useState('poster'); // 'poster' | 'plain'
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const qrCanvasRef = useRef(null);

  const liveUrl = useMemo(() => {
    if (typeof window === 'undefined') return 'https://your-app.vercel.app';
    return window.location.origin;
  }, []);

  const slugName = useMemo(
    () =>
      config.cafeName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'gaming-cafe',
    []
  );

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored on restricted clipboards
    }
  };

  const handleDownloadPng = async () => {
    const sourceCanvas = qrCanvasRef.current;
    if (!sourceCanvas) return;

    const triggerDownload = (canvas, filename) => {
      const url = canvas.toDataURL('image/png', 1.0);
      const link = document.createElement('a');
      link.download = filename;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 2200);
    };

    if (exportMode === 'plain') {
      // Clean 1200x1200 high-resolution QR sticker with generous quiet zone
      const out = document.createElement('canvas');
      out.width = 1200;
      out.height = 1200;
      const ctx = out.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, out.width, out.height);
      const pad = 100;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sourceCanvas, pad, pad, out.width - pad * 2, out.height - pad * 2);
      triggerDownload(out, `${slugName}-qr-code.png`);
      return;
    }

    // Print-ready 1200x1600 Table Tent Poster PNG
    const out = document.createElement('canvas');
    out.width = 1200;
    out.height = 1600;
    const ctx = out.getContext('2d');

    // Deep dark background
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, out.width, out.height);

    // Subtle glowing radial accents
    const cyanGlow = ctx.createRadialGradient(220, 200, 40, 220, 200, 520);
    cyanGlow.addColorStop(0, 'rgba(34, 211, 238, 0.28)');
    cyanGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
    ctx.fillStyle = cyanGlow;
    ctx.fillRect(0, 0, out.width, out.height);

    const purpleGlow = ctx.createRadialGradient(980, 1280, 40, 980, 1280, 560);
    purpleGlow.addColorStop(0, 'rgba(168, 85, 247, 0.28)');
    purpleGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
    ctx.fillStyle = purpleGlow;
    ctx.fillRect(0, 0, out.width, out.height);

    // Outer neon gradient border frame
    const borderGrad = ctx.createLinearGradient(0, 0, out.width, out.height);
    borderGrad.addColorStop(0, '#22d3ee');
    borderGrad.addColorStop(0.5, '#a855f7');
    borderGrad.addColorStop(1, '#10b981');
    roundRect(ctx, 52, 52, out.width - 104, out.height - 104, 48);
    ctx.lineWidth = 6;
    ctx.strokeStyle = borderGrad;
    ctx.stroke();

    // Inner subtle card tint
    roundRect(ctx, 56, 56, out.width - 112, out.height - 112, 44);
    ctx.fillStyle = 'rgba(18, 18, 24, 0.55)';
    ctx.fill();

    // Brand Crest Logo at top (preserving aspect ratio) with fallback pill
    ctx.textAlign = 'center';
    let logoLoaded = false;

    if (config.logoUrl) {
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = config.logoUrl;
        });
        const maxH = 210;
        const aspect = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1.4;
        const drawH = maxH;
        const drawW = Math.round(drawH * aspect);
        const drawX = Math.round((out.width - drawW) / 2);
        const drawY = 92;

        ctx.save();
        ctx.shadowColor = 'rgba(245, 158, 11, 0.45)';
        ctx.shadowBlur = 32;
        roundRect(ctx, drawX - 6, drawY - 6, drawW + 12, drawH + 12, 26);
        ctx.fillStyle = '#09090b';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
        ctx.stroke();
        ctx.restore();

        ctx.save();
        roundRect(ctx, drawX, drawY, drawW, drawH, 22);
        ctx.clip();
        ctx.drawImage(img, drawX, drawY, drawW, drawH);
        ctx.restore();

        logoLoaded = true;
      } catch {
        logoLoaded = false;
      }
    }

    if (!logoLoaded) {
      roundRect(ctx, 300, 128, 600, 68, 34);
      ctx.fillStyle = 'rgba(34, 211, 238, 0.12)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
      ctx.stroke();

      ctx.font = '700 28px "Space Grotesk", system-ui, sans-serif';
      ctx.fillStyle = '#e4e4e7';
      ctx.fillText(config.cafeName.toUpperCase(), 600, 172);
    }

    // Headline
    ctx.fillStyle = '#22d3ee';
    ctx.font = '700 32px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(config.poster.headline || 'SCAN TO UNLOCK', 600, 358);

    // Big Discount Text
    const textGrad = ctx.createLinearGradient(220, 390, 980, 470);
    textGrad.addColorStop(0, '#67e8f9');
    textGrad.addColorStop(0.5, '#ffffff');
    textGrad.addColorStop(1, '#c084fc');
    ctx.fillStyle = textGrad;
    ctx.font = '700 104px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(config.shortDiscount || '10% OFF', 600, 456);

    ctx.fillStyle = '#d4d4d8';
    ctx.font = '600 32px Inter, system-ui, sans-serif';
    ctx.fillText(config.discountText.toUpperCase(), 600, 512);

    // White high-contrast QR container
    const qrBoxSize = 640;
    const qrBoxX = (out.width - qrBoxSize) / 2;
    const qrBoxY = 562;
    ctx.save();
    ctx.shadowColor = 'rgba(34, 211, 238, 0.35)';
    ctx.shadowBlur = 45;
    roundRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 40);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    const qrInnerPad = 44;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      sourceCanvas,
      qrBoxX + qrInnerPad,
      qrBoxY + qrInnerPad,
      qrBoxSize - qrInnerPad * 2,
      qrBoxSize - qrInnerPad * 2
    );

    // Steps summary
    ctx.fillStyle = '#f4f4f5';
    ctx.font = '700 32px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(
      `1. Scan QR   •   2. Complete ${config.tasks.length} Quests   •   3. Show Live Pass`,
      600,
      1286
    );

    // URL pill
    roundRect(ctx, 210, 1344, 780, 68, 20);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.stroke();

    ctx.fillStyle = '#a5f3fc';
    ctx.font = '600 28px "JetBrains Mono", ui-monospace, monospace';
    const displayUrl = liveUrl.length > 38 ? `${liveUrl.slice(0, 35)}...` : liveUrl;
    ctx.fillText(displayUrl, 600, 1388);

    // Footer note
    ctx.fillStyle = '#71717a';
    ctx.font = '500 24px Inter, system-ui, sans-serif';
    ctx.fillText(
      config.poster.footerNote || 'One reward per phone every 24 hours • Live screen required',
      600,
      1482
    );

    triggerDownload(out, `${slugName}-table-poster-qr.png`);
  };

  return (
    <div className="relative flex min-h-[100dvh] flex-col overflow-x-hidden px-4 pb-12 pt-6 sm:pt-10">
      <AmbientBackground />

      <main className="mx-auto w-full max-w-md space-y-5">
        {/* Controls top bar (hidden when printing) */}
        <div className="no-print flex items-center justify-between gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-900/70 px-3 py-2 text-xs font-semibold text-zinc-300 backdrop-blur-md transition-colors hover:border-white/25 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Preview Promo
          </Link>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-200">
            <QrCode className="h-3.5 w-3.5" />
            Staff QR Tool
          </span>
        </div>

        {/* Mode toggle */}
        <div className="no-print grid grid-cols-2 rounded-2xl border border-white/10 bg-zinc-900/70 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setExportMode('poster')}
            className={`rounded-xl px-3 py-2.5 text-xs font-bold transition-all ${
              exportMode === 'poster'
                ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-lg'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Table Tent Poster
          </button>
          <button
            type="button"
            onClick={() => setExportMode('plain')}
            className={`rounded-xl px-3 py-2.5 text-xs font-bold transition-all ${
              exportMode === 'plain'
                ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-lg'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Plain QR Sticker
          </button>
        </div>

        {/* Printable Poster Preview */}
        <div className="print-poster animate-float-in">
          {exportMode === 'poster' ? (
            <div className="coupon-neon-frame">
              <div className="rounded-[22px] bg-[#0b0b10] p-6 text-center sm:p-7">
                {config.logoUrl ? (
                  <div className="mx-auto inline-flex overflow-hidden rounded-2xl border border-amber-400/35 bg-zinc-950 p-1 shadow-[0_0_28px_-8px_rgba(245,158,11,0.45)]">
                    <img
                      src={config.logoUrl}
                      alt={config.cafeName}
                      className="h-24 w-auto rounded-xl object-contain"
                    />
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1">
                    <Gamepad2 className="h-4 w-4 text-cyan-300" />
                    <span className="font-display text-xs font-bold uppercase tracking-[0.18em] text-zinc-100">
                      {config.cafeName}
                    </span>
                  </div>
                )}

                <p className="mt-4 flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  {config.poster.headline || 'SCAN TO UNLOCK'}
                </p>

                <h1 className="mt-1 bg-gradient-to-r from-cyan-300 via-white to-purple-300 bg-clip-text font-display text-4xl font-bold leading-none text-transparent">
                  {config.shortDiscount || '10% OFF'}
                </h1>
                <p className="mt-1.5 text-xs font-medium uppercase tracking-[0.14em] text-zinc-400">
                  {config.discountText}
                </p>

                {/* Crisp scannable QR block */}
                <div className="mx-auto mt-5 inline-flex rounded-3xl bg-white p-4 shadow-[0_0_38px_-10px_rgba(34,211,238,0.55)]">
                  <QRCodeCanvas
                    value={liveUrl}
                    size={220}
                    level="H"
                    includeMargin={false}
                    bgColor="#ffffff"
                    fgColor="#09090b"
                  />
                </div>

                <p className="mt-5 text-xs font-semibold text-zinc-200">
                  1. Scan QR &nbsp;•&nbsp; 2. Complete {config.tasks.length} Quests &nbsp;•&nbsp; 3. Show Live Pass
                </p>

                <div className="mt-3 truncate rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 font-mono text-[11px] text-cyan-200">
                  {liveUrl}
                </div>

                <p className="mt-3 text-[10px] text-zinc-500">
                  {config.poster.footerNote}
                </p>
              </div>
            </div>
          ) : (
            <div className="glass-card rounded-3xl p-6 text-center">
              <div className="mx-auto inline-flex rounded-3xl bg-white p-5 shadow-xl">
                <QRCodeCanvas
                  value={liveUrl}
                  size={240}
                  level="H"
                  includeMargin={false}
                  bgColor="#ffffff"
                  fgColor="#09090b"
                />
              </div>
              <p className="mt-4 font-mono text-xs text-cyan-200">{liveUrl}</p>
              <p className="mt-1 text-xs text-zinc-500">
                High-contrast 1200×1200 PNG with white quiet zone for stickers.
              </p>
            </div>
          )}
        </div>

        {/* Hidden ultra-high-resolution QR canvas used for crisp PNG export */}
        <div className="sr-only" aria-hidden="true">
          <QRCodeCanvas
            ref={qrCanvasRef}
            value={liveUrl}
            size={1024}
            level="H"
            includeMargin={false}
            bgColor="#ffffff"
            fgColor="#09090b"
          />
        </div>

        {/* Actions */}
        <div className="no-print space-y-2.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-500 px-5 py-3.5 text-sm font-bold text-white shadow-[0_0_26px_-6px_rgba(34,211,238,0.55)] transition-all hover:brightness-110 active:scale-[0.98]"
          >
            {downloaded ? (
              <>
                <Check className="h-[18px] w-[18px]" />
                <span>Downloaded PNG!</span>
              </>
            ) : (
              <>
                <Download className="h-[18px] w-[18px]" />
                <span>Download QR as PNG</span>
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-zinc-900/80 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/30 hover:bg-zinc-800"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-300" />
                  <span>Copied URL</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-cyan-300" />
                  <span>Copy Live URL</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-zinc-900/80 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/30 hover:bg-zinc-800"
            >
              <Printer className="h-4 w-4 text-purple-300" />
              <span>Print Poster</span>
            </button>
          </div>

          <p className="pt-1 text-center text-[11px] leading-relaxed text-zinc-500">
            This QR automatically encodes your current deployed domain (
            <span className="font-mono text-zinc-400">{liveUrl}</span>). Open{' '}
            <span className="font-mono text-zinc-400">/qr</span> on Vercel to
            download your final table-tent PNG.
          </p>
        </div>
      </main>
    </div>
  );
}
