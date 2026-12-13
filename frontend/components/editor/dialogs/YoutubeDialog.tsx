import { useState } from "react";

import { toYoutubeUrl } from "@/lib/urls";

import EditorDialog from "./EditorDialog";
import TextField from "./TextField";

type YoutubeDialogProps = {
  onInsert: (src: string) => void;
  onCancel: () => void;
  returnFocusTo?: HTMLElement | null;
};

export default function YoutubeDialog({
  onInsert,
  onCancel,
  returnFocusTo,
}: YoutubeDialogProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    const src = toYoutubeUrl(value);
    if (!src) {
      setError("Informe um link válido do YouTube (youtube.com ou youtu.be).");
      return;
    }
    onInsert(src);
  };

  return (
    <EditorDialog
      title="Inserir vídeo do YouTube"
      submitLabel="Inserir"
      submitDisabled={!value.trim()}
      error={error}
      onSubmit={submit}
      onCancel={onCancel}
      returnFocusTo={returnFocusTo}
    >
      <TextField
        label="Link do vídeo"
        value={value}
        onChange={(next) => {
          setValue(next);
          setError("");
        }}
        placeholder="https://www.youtube.com/watch?v=..."
        invalid={Boolean(error)}
        autoFocus
      />
    </EditorDialog>
  );
}
