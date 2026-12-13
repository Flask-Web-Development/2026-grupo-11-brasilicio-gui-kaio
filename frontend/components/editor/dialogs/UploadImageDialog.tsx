import { useState } from "react";

import { useImageUpload } from "@/hooks/useImageUpload";
import { imageFileProblem } from "@/lib/imageUpload";

import AltField from "./AltField";
import EditorDialog from "./EditorDialog";
import ImagePreview from "./ImagePreview";

type UploadImageDialogProps = {
  file: File; // escolhido no seletor do navegador
  previewUrl: string; // URL local (blob:) do arquivo, criada por quem abriu
  onInsert: (src: string, alt: string) => void;
  onCancel: () => void;
  returnFocusTo?: HTMLElement | null;
};

// imagem do computador: mostra a prévia, pede a descrição e só então envia
export default function UploadImageDialog({
  file,
  previewUrl,
  onInsert,
  onCancel,
  returnFocusTo,
}: UploadImageDialogProps) {
  const [alt, setAlt] = useState("");
  const { uploading, error, upload } = useImageUpload();

  const problem = imageFileProblem(file); // tipo ou tamanho recusado

  const submit = async () => {
    const image = await upload(file);
    if (image) onInsert(image.path, alt.trim());
  };

  return (
    <EditorDialog
      title="Enviar imagem do computador"
      description={file.name}
      submitLabel="Enviar e inserir"
      busyLabel="Enviando..."
      busy={uploading}
      submitDisabled={Boolean(problem)}
      error={problem ?? error}
      onSubmit={submit}
      onCancel={onCancel}
      returnFocusTo={returnFocusTo}
    >
      {!problem && <ImagePreview src={previewUrl} />}
      <AltField value={alt} onChange={setAlt} autoFocus />
    </EditorDialog>
  );
}
