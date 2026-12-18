import ConfirmDialog from "@/components/ui/ConfirmDialog";

import { isPublished } from "@/lib/posts";

import type { Post } from "@/types/post";

type ChangeStatusDialogProps = {
  post: Post;
  busy: boolean;
  error: string;
  onConfirm: () => void;
  onCancel: () => void;
};

// confirmação da troca de status feita pela lista do painel
export default function ChangeStatusDialog({
  post,
  busy,
  error,
  onConfirm,
  onCancel,
}: ChangeStatusDialogProps) {
  const published = isPublished(post);

  return (
    <ConfirmDialog
      tone="primary"
      title={published ? "Mudar para rascunho?" : "Publicar?"}
      description={
        published ? (
          <>“{post.title}” deixará de aparecer no blog.</>
        ) : (
          <>“{post.title}” passará a aparecer no blog.</>
        )
      }
      confirmLabel={published ? "Mudar para rascunho" : "Publicar"}
      busyLabel="Salvando..."
      busy={busy}
      error={error}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
