import ConfirmDialog from "@/components/ui/ConfirmDialog";

import type { Post } from "@/types/post";

type DeletePostDialogProps = {
  post: Post;
  busy: boolean;
  error: string;
  onConfirm: () => void;
  onCancel: () => void;
};

// confirmação da exclusão lógica: o post vai para a lixeira por 60 dias
export default function DeletePostDialog({
  post,
  busy,
  error,
  onConfirm,
  onCancel,
}: DeletePostDialogProps) {
  return (
    <ConfirmDialog
      title="Mover para a lixeira?"
      description={
        <>
          “{post.title}” sai do blog e fica na lixeira por 60 dias. Nesse prazo
          você pode restaurá-lo, e ele volta como rascunho. Depois disso, é
          apagado de vez.
        </>
      }
      confirmLabel="Mover para a lixeira"
      busyLabel="Movendo..."
      busy={busy}
      error={error}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
