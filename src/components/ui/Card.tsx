interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function Card({ children, className = "", hover = true }: CardProps) {
  return (
    <div
      className={`bg-mawj-dark-surface border border-mawj-dark-border rounded-xl p-6 transition-all duration-250 ${
        hover ? "hover:border-mawj-purple hover:shadow-purple" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
