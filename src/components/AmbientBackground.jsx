export default function AmbientBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden -z-10"
      aria-hidden="true"
    >
      {/* Subtle esports grid */}
      <div className="neon-grid-bg absolute inset-0" />

      {/* Cyan top-left glow */}
      <div className="absolute -top-32 -left-24 h-80 w-80 rounded-full bg-cyan-500/20 blur-[110px] animate-pulse-slow" />

      {/* Purple mid-right glow */}
      <div
        className="absolute top-1/3 -right-28 h-80 w-80 rounded-full bg-purple-600/20 blur-[120px] animate-pulse-slow"
        style={{ animationDelay: '1.4s' }}
      />

      {/* Deep indigo bottom glow */}
      <div className="absolute -bottom-32 left-1/2 h-72 w-96 -translate-x-1/2 rounded-full bg-cyan-600/10 blur-[120px]" />

      {/* Faint vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(9,9,11,0.75)_100%)]" />
    </div>
  );
}
