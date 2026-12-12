import type { ReactNode } from "react";

import { ui } from "@/lib/ui";

type BadgeProps = {
  children: ReactNode;
  tone?: string; // cores: ui.tone.*, statusTone(...), roleTone(...)
  outline?: boolean; // com borda e peso médio
  className?: string; // só posição/margem (ex.: "mb-3 inline-block")
};

export default function Badge({
  children,
  tone = ui.tone.neutral,
  outline = false,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`rounded-md px-2 py-0.5 text-xs ${outline ? "border font-medium" : "font-semibold"} ${tone} ${className}`}
    >
      {children}
    </span>
  );
}
