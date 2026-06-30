export default function Spinner({ size = "md", className = "" }) {
  const sizes = { sm: "text-[18px]", md: "text-[24px]", lg: "text-[36px]" };
  return (
    <span
      className={`ms animate-spin text-primary ${sizes[size]} ${className}`}
    >
      progress_activity
    </span>
  );
}
