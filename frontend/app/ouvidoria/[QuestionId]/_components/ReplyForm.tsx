import { useState } from "react";

import { ui } from "@/lib/ui";

// o que acontece com o status ao enviar, para cada lado da conversa
const replyHint = (staffReply: boolean, closed: boolean) =>
  staffReply
    ? closed
      ? "Esta solicitação está fechada. Ao responder, permanecerá fechada."
      : "Ao enviar, a solicitação passa para Respondida."
    : closed
      ? "Esta solicitação está fechada. Ao enviar, ela é reaberta e volta para Aguardando resposta."
      : "Ao enviar, a solicitação volta para Aguardando resposta.";

type ReplyFormProps = {
  staffReply: boolean; // a equipe respondendo (texto e aviso mudam)
  closed: boolean;
  onSend: (content: string) => Promise<boolean>; // true se enviou (limpa o campo)
};

// campo para responder na conversa
export default function ReplyForm({ staffReply, closed, onSend }: ReplyFormProps) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  async function submit() {
    const value = text.trim();
    if (!value) return;
    setSending(true);
    const sent = await onSend(value);
    setSending(false);
    if (sent) setText("");
  }

  return (
    <form
      className="mt-8 border-t border-slate-200 pt-6"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label
        htmlFor="reply"
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {staffReply ? "Responder" : "Sua mensagem"}
      </label>
      <textarea
        id="reply"
        rows={4}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Escreva sua mensagem"
        className={`${ui.field} resize-y`}
      />
      <p className="mt-2 text-sm text-slate-500">
        {replyHint(staffReply, closed)}
      </p>
      <div className="mt-4">
        <button
          type="submit"
          disabled={sending || !text.trim()}
          className={ui.primaryBtn}
        >
          {sending ? "Enviando..." : "Enviar mensagem"}
        </button>
      </div>
    </form>
  );
}
