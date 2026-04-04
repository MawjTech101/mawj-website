interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glass?: boolean;
}

export function Card({ children, className = "", hover = true, glass = false }: CardProps) {
  const base = glass
    ? "bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6 transition-all duration-250"
    : "bg-mawj-dark-surface border border-mawj-dark-border rounded-xl p-6 transition-all duration-250";

  const hoverStyles = hover
    ? "hover:border-mawj-purple/60 hover:shadow-purple"
    : "";

  return (
    <div className={`${base} ${hoverStyles} ${className}`}>
      {children}
    </div>
  );
}
