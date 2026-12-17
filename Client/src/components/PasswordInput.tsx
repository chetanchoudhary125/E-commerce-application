import { useId, useState } from "react";

interface PasswordInputProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder?: string;
  minLength?: number;
  maxLength?: number;
  hint?: string;
}

export function PasswordInput({
  label,
  name,
  value,
  onChange,
  autoComplete,
  placeholder,
  minLength,
  maxLength = 72,
  hint,
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);
  const inputId = useId();

  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          type={isVisible ? "text" : "password"}
          name={name}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          minLength={minLength}
          maxLength={maxLength}
          required
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 pr-16 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
        <button
          type="button"
          onClick={() => setIsVisible((prev) => !prev)}
          aria-label={isVisible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-2 my-auto h-7 cursor-pointer rounded px-2 text-xs font-medium text-slate-500 transition hover:text-slate-800"
        >
          {isVisible ? "Hide" : "Show"}
        </button>
      </div>
      {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
