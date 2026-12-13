import type { ReactNode } from "react";

import { ui } from "@/lib/ui";

type InlineConfirmProps = {
  title: string;
  description: ReactNode;
  confirmLabel: string;
  busyLabel: string; // texto do botão enquanto a ação roda
  busy?: boolean;
  danger?: boolean; // botão vermelho (tirar acesso, fechar, ocultar)
  onConfirm: () => void;
  onCancel: () => void;
  className?: string;
};

// confirmação no próprio lugar, sem modal: pergunta, explicação e Cancelar/Confirmar
export default function InlineConfirm({
  title,
  description,
  confirmLabel,
  busyLabel,
  busy = false,
  danger = false,
  onConfirm,
  onCancel,
  className = "",
}: InlineConfirmProps) {
  return (
    <div className={className}>
      <p className="font-semibold text-green-950">{title}</p>
      <p className="mt-1 text-sm text-slate-600">{description}</p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          className={ui.secondaryBtn}
        >
          Cancelar
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onConfirm}
          className={danger ? ui.dangerSolidBtn : ui.primaryBtn}
        >
          {busy ? busyLabel : confirmLabel}
        </button>
      </div>
    </div>
  );
}
