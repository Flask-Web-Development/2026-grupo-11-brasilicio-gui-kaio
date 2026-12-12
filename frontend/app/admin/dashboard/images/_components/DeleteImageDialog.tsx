import ConfirmDialog from "@/components/ui/ConfirmDialog";

import type { Image } from "@/types/image";

import ImageThumb from "./ImageThumb";

// imagem a apagar, em quantos posts ela é usada e o botão que abriu o modal
// (recebe o foco de volta quando ele fecha)
export type DeleteImageTarget = {
  image: Image;
  count: number;
  opener: HTMLElement | null;
};

type DeleteImageDialogProps = {
  target: DeleteImageTarget;
  busy: boolean;
  error: string;
  onConfirm: () => void;
  onCancel: () => void;
};

// confirmação antes de apagar uma imagem de vez
export default function DeleteImageDialog({
  target,
  busy,
  error,
  onConfirm,
  onCancel,
}: DeleteImageDialogProps) {
  const { image, count, opener } = target;

  return (
    <ConfirmDialog
      title="Apagar esta imagem?"
      description={
        <>
          {count > 0
            ? `Ela é usada em ${count} ${count === 1 ? "post" : "posts"}. Se você apagar, deixa de aparecer ${count === 1 ? "nele" : "neles"}. `
            : "Ela não é usada em nenhum post. "}
          Essa ação não pode ser desfeita.
        </>
      }
      confirmLabel="Apagar imagem"
      busyLabel="Apagando..."
      busy={busy}
      error={error}
      onConfirm={onConfirm}
      onCancel={onCancel}
      returnFocusTo={opener}
    >
      <div className="mb-4 overflow-hidden rounded-xl border border-slate-200">
        <ImageThumb src={image.path} />
      </div>
    </ConfirmDialog>
  );
}
