const styles = {
  critical: "text-critical-fg bg-critical-bg",
  high:     "text-high-fg bg-high-bg",
  pending:  "text-high-fg bg-high-bg",
  success:  "text-success-fg bg-success-bg",
  verified: "text-success-fg bg-success-bg",
  active:   "text-success-fg bg-success-bg",
  info:     "text-info-fg bg-info-bg",
  muted:    "text-text-muted bg-page",
};

export default function StatusPill({ status, label, className = "" }) {
  const style = styles[status] ?? styles.muted;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${style} ${className}`}
    >
      {label ?? status}
    </span>
  );
}
