import { useState } from "react";

import { errorMessage } from "@/lib/errors";
import { reading } from "@/lib/fonts";
import { formatDateTime } from "@/lib/format";
import { ui } from "@/lib/ui";

type MessageItemProps = {
  author: string;
  fromStaff: boolean; // resposta da equipe (faixa verde à esquerda)
  createdAt: string | null;
  updatedAt: string | null;
  content: string;
  canEdit: boolean;
  onSave: (content: string) => Promise<void>;
};

// uma mensagem da conversa; quem escreveu pode editar
export default function MessageItem({
  author,
  fromStaff,
  createdAt,
  updatedAt,
  content,
  canEdit,
  onSave,
}: MessageItemProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(content);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    const next = draft.trim();
    if (!next) {
      setError("A mensagem não pode ficar vazia.");
      return;
    }
    if (next === content) {
      setEditing(false);
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave(next);
      setEditing(false);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <li
      className={`border-l-4 pl-4 sm:pl-5 ${
        fromStaff ? "border-green-700" : "border-slate-300"
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p className="font-semibold text-green-950">{author}</p>
        <p className="text-sm text-slate-500">
          <time dateTime={createdAt ?? undefined}>
            {formatDateTime(createdAt) ?? "-"}
          </time>
          {updatedAt ? `, editada em ${formatDateTime(updatedAt) ?? "-"}` : ""}
        </p>
      </div>

      {editing ? (
        <div className="mt-3">
          <label htmlFor="edit-message" className="sr-only">
            Editar mensagem
          </label>
          <textarea
            id="edit-message"
            autoFocus
            rows={5}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className={`${ui.field} resize-y`}
          />
          {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={save}
              className={ui.primaryBtn}
            >
              {saving ? "Salvando..." : "Salvar"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setDraft(content);
                setError("");
                setEditing(false);
              }}
              className={ui.secondaryBtn}
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <>
          <div
            className={`${reading.className} mt-2 max-w-prose whitespace-pre-wrap wrap-break-word text-lg leading-8 text-slate-700`}
          >
            {content}
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={() => {
                setDraft(content);
                setEditing(true);
              }}
              className={`mt-2 rounded text-sm font-medium text-green-800 underline underline-offset-2 ${ui.focus}`}
            >
              Editar
            </button>
          )}
        </>
      )}
    </li>
  );
}
