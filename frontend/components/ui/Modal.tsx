// Usa hooks: importe só em componentes de cliente

import { useEffect, type ReactNode } from "react";

type ModalProps = {
  onClose: () => void;
  closeDisabled?: boolean; // ex.: enquanto apaga, Esc e clique fora não fecham
  labelledBy: string;
  describedBy?: string;
  returnFocusTo?: HTMLElement | null; // padrão: o elemento focado ao abrir
  children: ReactNode;
};

export default function Modal({
  onClose,
  closeDisabled = false,
  labelledBy,
  describedBy,
  returnFocusTo,
  children,
}: ModalProps) {
  // trava a rolagem do fundo e, ao fechar, devolve o foco
  useEffect(() => {
    const opener =
      returnFocusTo ?? (document.activeElement as HTMLElement | null);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      opener?.focus();
    };
  }, [returnFocusTo]);

  // Esc fecha
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !closeDisabled) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, closeDisabled]);

  return (
    // z-[105]: acima do Header (z-100) e abaixo do aviso de cookies (z-[110])
    <div
      className="fixed inset-0 z-[105] flex items-end justify-center bg-slate-900/60 p-4 sm:items-center"
      onClick={() => !closeDisabled && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-slate-300 bg-white p-6 shadow-xl"
      >
        {children}
      </div>
    </div>
  );
}
