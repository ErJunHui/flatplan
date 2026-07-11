export function Kicker({
  children,
  dark = false,
  className = "",
}: {
  children: React.ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`text-xs font-semibold uppercase tracking-[0.12em] ${dark ? "text-dark-muted" : "text-muted"} ${className}`}
    >
      {children}
    </div>
  );
}
