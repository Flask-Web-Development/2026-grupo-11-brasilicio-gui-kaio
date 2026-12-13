import { useState } from "react";

import { ui } from "@/lib/ui";
import { toHttpUrl } from "@/lib/urls";

import EditorDialog from "./EditorDialog";
import TextField from "./TextField";

type LinkDialogProps = {
  currentHref: string; // "" quando o trecho ainda não tem link
  onApply: (href: string | null) => void; // null remove o link
  onCancel: () => void;
  returnFocusTo?: HTMLElement | null;
};

// link no texto selecionado; endereço vazio remove o link
export default function LinkDialog({
  currentHref,
  onApply,
  onCancel,
  returnFocusTo,
}: LinkDialogProps) {
  const [value, setValue] = useState(currentHref);
  const [error, setError] = useState("");

  const submit = () => {
    const url = value.trim();
    if (!url) {
      onApply(null);
      return;
    }
    const href = toHttpUrl(url);
    if (!href) {
      setError("Informe um endereço válido, como https://exemplo.com.");
      return;
    }
    onApply(href);
  };

  return (
    <EditorDialog
      title={currentHref ? "Editar link" : "Inserir link"}
      description="O link é aplicado ao texto selecionado."
      submitLabel="Aplicar"
      error={error}
      onSubmit={submit}
      onCancel={onCancel}
      returnFocusTo={returnFocusTo}
      extraAction={
        currentHref ? (
          <button
            type="button"
            onClick={() => onApply(null)}
            className={ui.dangerBtn}
          >
            Remover link
          </button>
        ) : undefined
      }
    >
      <TextField
        label="Endereço"
        value={value}
        onChange={(next) => {
          setValue(next);
          setError("");
        }}
        placeholder="https://"
        invalid={Boolean(error)}
        autoFocus
      />
    </EditorDialog>
  );
}
