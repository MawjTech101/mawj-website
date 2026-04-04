import Link from "next/link";

type ButtonVariant = "primary" | "secondary" | "ghost";

interface ButtonProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
  href?: string;
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit";
}

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-mawj-purple text-white hover:bg-mawj-purple-hover hover:shadow-purple hover:-translate-y-[1px]",
  secondary:
    "bg-mawj-dark-surface text-white border border-mawj-dark-border hover:border-mawj-gray hover:-translate-y-[1px] hover:shadow-md",
  ghost:
    "bg-transparent text-mawj-purple border border-mawj-purple hover:bg-mawj-purple-light hover:-translate-y-[1px]",
};

export function Button({
  children,
  variant = "primary",
  href,
  onClick,
  className = "",
  type = "button",
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center font-body font-semibold text-sm px-6 py-3 rounded-lg cursor-pointer transition-all duration-150 ease-in-out";

  const classes = `${base} ${variants[variant]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={classes}>
      {children}
    </button>
  );
}
