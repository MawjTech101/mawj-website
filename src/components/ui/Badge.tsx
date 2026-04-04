interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "purple";
  className?: string;
}

export function Badge({
  children,
  variant = "default",
  className = "",
}: BadgeProps) {
  const variants = {
    default: "bg-mawj-dark-surface border-mawj-dark-border text-mawj-text-secondary",
    purple: "bg-mawj-purple-light border-mawj-purple text-mawj-purple",
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-1.5 text-xs font-medium border rounded-full tracking-wide ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
