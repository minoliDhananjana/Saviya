import { forwardRef } from "react";

const Input = forwardRef(function Input(
  { label, error, icon, className = "", ...props },
  ref
) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-semibold text-text-body">{label}</label>
      )}
      <div className="relative">
        {icon && (
          <span className="ms absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-[20px] pointer-events-none">
            {icon}
          </span>
        )}
        <input
          ref={ref}
          className={`
            w-full border border-border-input bg-white text-text-body text-sm
            placeholder:text-text-muted rounded-[10px] px-3.5 py-[10px]
            outline-none transition-colors duration-150
            focus:border-primary focus:ring-2 focus:ring-primary/20
            disabled:bg-page disabled:cursor-not-allowed
            ${icon ? "pl-10" : ""}
            ${error ? "border-critical-fg focus:border-critical-fg focus:ring-critical-fg/20" : ""}
            ${className}
          `}
          {...props}
        />
      </div>
      {error && (
        <p className="text-xs text-critical-fg flex items-center gap-1">
          <span className="ms text-[14px]">error</span>
          {error}
        </p>
      )}
    </div>
  );
});

export default Input;
