import { useState } from "react";

import AltField from "./AltField";
import EditorDialog from "./EditorDialog";
import ImagePreview from "./ImagePreview";

type ImageAltDialogProps = {
  src: string; // imagem selecionada no texto
  currentAlt: string;
  onSave: (alt: string) => void;
  onCancel: () => void;
  returnFocusTo?: HTMLElement | null;
};

// texto alternativo da imagem selecionada no editor
export default function ImageAltDialog({
  src,
  currentAlt,
  onSave,
  onCancel,
  returnFocusTo,
}: ImageAltDialogProps) {
  const [alt, setAlt] = useState(currentAlt);

  return (
    <EditorDialog
      title="Descrição da imagem"
      submitLabel="Salvar"
      onSubmit={() => onSave(alt.trim())}
      onCancel={onCancel}
      returnFocusTo={returnFocusTo}
    >
      {src && <ImagePreview src={src} />}
      <AltField value={alt} onChange={setAlt} autoFocus />
    </EditorDialog>
  );
}
