import { useState } from "react";

import { parseImageSrc } from "@/lib/imageUpload";

import AltField from "./AltField";
import EditorDialog from "./EditorDialog";
import ImagePreview from "./ImagePreview";
import TextField from "./TextField";

type ImageUrlDialogProps = {
  onInsert: (src: string, alt: string) => void;
  onCancel: () => void;
  returnFocusTo?: HTMLElement | null;
};

// imagem por endereço: http(s) ou o endereço de uma imagem da Galeria
export default function ImageUrlDialog({
  onInsert,
  onCancel,
  returnFocusTo,
}: ImageUrlDialogProps) {
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [error, setError] = useState("");

  const src = parseImageSrc(url);

  const submit = () => {
    if (!src) {
      setError(
        "Informe uma URL de imagem válida (http/https ou endereço copiado da Galeria).",
      );
      return;
    }
    onInsert(src, alt.trim());
  };

  return (
    <EditorDialog
      title="Inserir imagem por URL"
      description="Cole o endereço de uma imagem da internet ou o endereço copiado da Galeria de imagens."
      submitLabel="Inserir"
      submitDisabled={!url.trim()}
      error={error}
      onSubmit={submit}
      onCancel={onCancel}
      returnFocusTo={returnFocusTo}
    >
      <TextField
        label="Endereço da imagem"
        value={url}
        onChange={(next) => {
          setUrl(next);
          setError("");
        }}
        placeholder="https://..."
        invalid={Boolean(error)}
        autoFocus
      />
      {src && <ImagePreview src={src} />}
      <AltField value={alt} onChange={setAlt} />
    </EditorDialog>
  );
}
