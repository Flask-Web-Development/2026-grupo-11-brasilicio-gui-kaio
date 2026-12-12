import type { ReactNode } from "react";

import { ui } from "@/lib/ui";

type ChipOption<T extends string> = { value: T; label: ReactNode };

type ChipGroupProps<T extends string> = {
  options: ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label?: string; // aria-label do grupo
  className?: string;
  children?: ReactNode;
};

// botões de escolha única (filtros, status, tipo)
export default function ChipGroup<T extends string>({
  options,
  value,
  onChange,
  label,
  className = "",
  children,
}: ChipGroupProps<T>) {
  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${className}`}
      role={label ? "group" : undefined}
      aria-label={label}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={ui.chip(value === option.value)}
        >
          {option.label}
        </button>
      ))}
      {children}
    </div>
  );
}
