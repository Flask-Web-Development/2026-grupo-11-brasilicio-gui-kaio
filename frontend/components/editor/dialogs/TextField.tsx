import { useId } from "react";

import { ui } from "@/lib/ui";

type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  invalid?: boolean;
  autoFocus?: boolean;
};

// campo de endereço (link, imagem, vídeo) das janelas do editor
export default function TextField({
  label,
  value,
  onChange,
  placeholder,
  invalid = false,
  autoFocus = false,
}: TextFieldProps) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="url"
        autoComplete="off"
        spellCheck={false}
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        className={`${ui.input} mt-2 text-sm ${invalid ? "border-red-500" : ""}`}
      />
    </div>
  );
}
