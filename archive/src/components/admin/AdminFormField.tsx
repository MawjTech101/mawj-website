"use client";

interface AdminFormFieldProps {
  label: string;
  name: string;
  type?: "text" | "email" | "password" | "textarea" | "select" | "number";
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  options?: { label: string; value: string }[];
  rows?: number;
}

export function AdminFormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  required,
  options,
  rows = 4,
}: AdminFormFieldProps) {
  const baseClass =
    "w-full px-3.5 py-2.5 bg-mawj-dark border border-mawj-dark-border rounded-lg text-white text-sm placeholder:text-mawj-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-mawj-purple/50 focus:border-mawj-purple transition-all";

  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-mawj-text-secondary mb-1.5"
      >
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {type === "textarea" ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          rows={rows}
          className={`${baseClass} resize-y`}
        />
      ) : type === "select" ? (
        <select
          id={name}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          className={baseClass}
        >
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          className={baseClass}
        />
      )}
    </div>
  );
}
