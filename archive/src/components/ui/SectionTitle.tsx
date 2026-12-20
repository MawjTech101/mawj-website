interface SectionTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function SectionTitle({ children, className = "" }: SectionTitleProps) {
  return (
    <h2
      className={`font-display font-bold text-[clamp(32px,5vw,56px)] leading-[1.1] mb-6 ${className}`}
    >
      {children}
    </h2>
  );
}
