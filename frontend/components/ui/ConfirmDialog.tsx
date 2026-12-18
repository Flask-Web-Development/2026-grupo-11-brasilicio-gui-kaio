import { useId, type ReactNode } from "react";

import Modal from "@/components/ui/Modal";
import { ui } from "@/lib/ui";

type ConfirmDialogProps = {
  title: string;
  description: ReactNode;
  confirmLabel: string;
  busyLabel: string;
  busy?: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
  returnFocusTo?: HTMLElement | null;
  children?: ReactNode; // acima do título (ex.: prévia da imagem)
  tone?: "danger" | "primary"; // botão de confirmar: vermelho (remoções) ou verde (ações comuns)
};

// confirmação de uma ação: remoção (mover para a lixeira, apagar imagem etc) ou mudança que pede um "tem certeza?" (publicar, despublicar)
export default function ConfirmDialog({
  title,
  description,
  confirmLabel,
  busyLabel,
  busy = false,
  error,
  onConfirm,
  onCancel,
  returnFocusTo,
  children,
  tone = "danger",
}: ConfirmDialogProps) {
  const id = useId();

  return (
    <Modal
      onClose={onCancel}
      closeDisabled={busy}
      labelledBy={`${id}-title`}
      describedBy={`${id}-desc`}
      returnFocusTo={returnFocusTo}
    >
      {children}
      <h3 id={`${id}-title`} className="text-xl font-bold text-green-950">
        {title}
      </h3>
      <p id={`${id}-desc`} className="mt-2 text-slate-600">
        {description}
      </p>
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          autoFocus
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
          className={tone === "danger" ? ui.dangerSolidBtn : ui.primaryBtn}
        >
          {busy ? busyLabel : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
