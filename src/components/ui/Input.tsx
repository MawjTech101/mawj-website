import { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, className = "", ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-mawj-text-secondary mb-2">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full bg-mawj-dark-surface border border-mawj-dark-border rounded-lg px-4 py-3 text-mawj-text-primary font-body text-sm transition-colors duration-150 placeholder:text-mawj-gray focus:outline-none focus:border-mawj-purple focus:ring-2 focus:ring-mawj-purple-light ${className}`}
          {...props}
        />
      </div>
    );
  }
);

Input.displayName = "Input";
