import { useState } from "react";

import InlineConfirm from "@/components/ui/InlineConfirm";

import { ui } from "@/lib/ui";

// textos de cada ação: o admin fecha ou reabre; o solicitante oculta
const ACTIONS = {
  close: {
    button: "Fechar solicitação",
    title: "Fechar esta solicitação?",
    description:
      "Se o solicitante enviar uma nova mensagem, ela será reaberta e voltará para Aguardando resposta.",
    confirm: "Fechar",
  },
  reopen: {
    button: "Reabrir",
    title: "Reabrir esta solicitação?",
    description: "Ela voltará para Respondida.",
    confirm: "Reabrir",
  },
  hide: {
    button: "Ocultar solicitação",
    title: "Ocultar esta solicitação?",
    description:
      "Ela some da sua lista, é fechada e não recebe novas mensagens. Isso não pode ser desfeito.",
    confirm: "Ocultar",
  },
};

export type QuestionActionKind = keyof typeof ACTIONS;

type QuestionActionsProps = {
  kind: QuestionActionKind;
  acting: boolean;
  onOpen: () => void; // ao abrir a confirmação (ex.: limpar o erro anterior)
  onConfirm: () => Promise<boolean>; // true se deu certo (fecha a confirmação)
  className?: string;
};

// botão da ação principal da solicitação, com confirmação antes
export default function QuestionActions({
  kind,
  acting,
  onOpen,
  onConfirm,
  className = "",
}: QuestionActionsProps) {
  const [confirming, setConfirming] = useState(false);
  const text = ACTIONS[kind];

  async function confirm() {
    if (await onConfirm()) setConfirming(false);
  }

  return (
    <div className={className}>
      {confirming ? (
        <InlineConfirm
          className={`${ui.panel} p-4`}
          title={text.title}
          description={text.description}
          confirmLabel={text.confirm}
          busyLabel="Aguarde..."
          busy={acting}
          danger
          onCancel={() => setConfirming(false)}
          onConfirm={confirm}
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            onOpen();
            setConfirming(true);
          }}
          className={`${ui.dangerBtn} w-full`}
        >
          {text.button}
        </button>
      )}
    </div>
  );
}
