const variants = {
  primary:
    "bg-primary text-white border-transparent hover:bg-primary-deep shadow-btn",
  outline:
    "bg-white text-text-body border-border-input hover:border-primary hover:text-primary",
  ghost:
    "bg-transparent text-text-secondary border-transparent hover:bg-primary-tint hover:text-primary-deep",
  danger:
    "bg-critical-bg text-critical-fg border-transparent hover:opacity-90",
};

const sizes = {
  sm: "px-4 py-2 text-sm rounded-[10px]",
  md: "px-5 py-[11px] text-sm rounded-[10px]",
  lg: "px-6 py-[15px] text-base rounded-[12px]",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  icon,
  loading = false,
  className = "",
  ...props
}) {
  return (
    <button
      className={`
        inline-flex items-center justify-center gap-2 font-semibold border
        transition-colors duration-150 cursor-pointer disabled:opacity-50
        disabled:cursor-not-allowed
        ${variants[variant]} ${sizes[size]} ${className}
      `}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <span className="ms text-[18px] animate-spin">progress_activity</span>
      ) : icon ? (
        <span className="ms text-[18px]">{icon}</span>
      ) : null}
      {children}
    </button>
  );
}
