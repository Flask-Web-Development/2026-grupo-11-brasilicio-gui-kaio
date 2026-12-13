import type { ReactNode } from "react";

import { focusRing } from "./styles";

type ToolButtonProps = {
  label: string; // também vira a dica (title) e o nome para leitores de tela
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode; // o ícone
};

// botão da barra de formatação
export default function ToolButton({
  label,
  active,
  disabled,
  onClick,
  children,
}: ToolButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      // não tira o foco do texto ao clicar
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? "bg-amber-200 text-green-950 hover:bg-amber-300 active:bg-amber-400"
          : "text-slate-700 hover:bg-slate-300/70 active:bg-slate-400/70"
      } ${focusRing}`}
    >
      {children}
    </button>
  );
}
