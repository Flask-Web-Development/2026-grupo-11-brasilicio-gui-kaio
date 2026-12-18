import CoverImage from "@/components/ui/CoverImage";
import type { CoverCrop } from "@/lib/cover";

type PostCoverProps = {
  src: string;
  alt: string | null; // vazio = decorativa (o leitor de tela pula)
  crop: CoverCrop;
};

// Capa no topo do post, centralizada. A altura máxima evita que capas quadradas ou em retrato ocupem a tela toda; as 16:9 continuam com a largura inteira.
const MAX_COVER_HEIGHT = "min(32rem, 70vh)";

// se o link estiver quebrado, some em vez de mostrar o ícone de erro
export default function PostCover({ src, alt, crop }: PostCoverProps) {
  return (
    <CoverImage
      src={src}
      alt={alt ?? ""}
      crop={crop}
      maxHeight={MAX_COVER_HEIGHT}
      className="mx-auto mb-8 w-full rounded-xl"
      onError={(e) => {
        const box = e.currentTarget.parentElement;
        if (box) box.hidden = true;
      }}
    />
  );
}
