import CoverImage from "@/components/ui/CoverImage";
import type { CoverCrop } from "@/lib/cover";

type PostCoverProps = {
  src: string;
  alt: string | null; // vazio = decorativa (o leitor de tela pula)
  crop: CoverCrop;
};

// capa no topo do post; se o link estiver quebrado, some em vez de mostrar o ícone de erro
export default function PostCover({ src, alt, crop }: PostCoverProps) {
  return (
    <CoverImage
      src={src}
      alt={alt ?? ""}
      crop={crop}
      className="mb-8 aspect-video w-full rounded-xl"
      onError={(e) => {
        const box = e.currentTarget.parentElement;
        if (box) box.hidden = true;
      }}
    />
  );
}
