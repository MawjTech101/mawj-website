interface SectionLabelProps {
  children: React.ReactNode;
}

export function SectionLabel({ children }: SectionLabelProps) {
  return (
    <span className="font-mono text-xs font-medium text-mawj-purple uppercase tracking-widest mb-4 block">
      {children}
    </span>
  );
}
