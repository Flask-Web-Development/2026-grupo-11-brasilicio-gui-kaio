import { useId, type KeyboardEvent, type ReactNode } from "react";

import Modal from "@/components/ui/Modal";
import { ui } from "@/lib/ui";

type EditorDialogProps = {
  title: string;
  description?: ReactNode;
  submitLabel: string;
  busyLabel?: string; // ex.: "Enviando..."
  busy?: boolean; // enquanto trabalha: botões, Esc e clique fora ficam travados
  submitDisabled?: boolean;
  error?: string;
  onSubmit: () => void;
  onCancel: () => void;
  returnFocusTo?: HTMLElement | null; // ao fechar, o foco volta para o texto
  extraAction?: ReactNode; // botão entre "Cancelar" e o principal (ex.: "Remover link")
  children: ReactNode; // os campos
};

// Janela das ações do editor que pedem algum dado (link, imagem, vídeo).
// Não usa <form>: o editor já está dentro do formulário do post. Enter em um
// campo confirma esta janela (e não envia o post).
export default function EditorDialog({
  title,
  description,
  submitLabel,
  busyLabel,
  busy = false,
  submitDisabled = false,
  error,
  onSubmit,
  onCancel,
  returnFocusTo,
  extraAction,
  children,
}: EditorDialogProps) {
  const id = useId();

  const submitOnEnter = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    const field = e.target;
    if (
      !(field instanceof HTMLInputElement) &&
      !(field instanceof HTMLTextAreaElement)
    )
      return;
    e.preventDefault();
    if (!busy && !submitDisabled) onSubmit();
  };

  return (
    <Modal
      onClose={onCancel}
      closeDisabled={busy}
      labelledBy={`${id}-title`}
      describedBy={description ? `${id}-desc` : undefined}
      returnFocusTo={returnFocusTo}
    >
      <div onKeyDown={submitOnEnter}>
        <h3 id={`${id}-title`} className="text-xl font-bold text-green-950">
          {title}
        </h3>
        {description && (
          <p id={`${id}-desc`} className="mt-2 text-sm text-slate-600">
            {description}
          </p>
        )}

        <div className="mt-5 flex flex-col gap-4">{children}</div>

        {error && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className={ui.secondaryBtn}
          >
            Cancelar
          </button>
          {extraAction}
          <button
            type="button"
            disabled={busy || submitDisabled}
            onClick={onSubmit}
            className={ui.primaryBtn}
          >
            {busy && busyLabel ? busyLabel : submitLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
