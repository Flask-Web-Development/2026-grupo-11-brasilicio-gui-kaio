import { imageFileName } from "@/lib/images";
import { ui } from "@/lib/ui";

import type { Image } from "@/types/image";

import ImageThumb from "./ImageThumb";

type ImageCardProps = {
  image: Image;
  copied: boolean; // o endereço acabou de ser copiado
  checking: boolean; // verificando em quantos posts a imagem é usada
  onCopy: () => void;
  onRemove: () => void;
};

// imagem da galeria: miniatura, nome, endereço e ações
export default function ImageCard({
  image,
  copied,
  checking,
  onCopy,
  onRemove,
}: ImageCardProps) {
  return (
    <li className={`${ui.panel} flex flex-col overflow-hidden`}>
      <ImageThumb src={image.path} />

      <div className="flex flex-1 flex-col p-4">
        <p className="truncate font-semibold text-green-950">
          {imageFileName(image.path)}
        </p>
        <p
          className="mt-1 select-all truncate text-sm text-slate-500"
          title={image.path}
        >
          {image.path}
        </p>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onCopy}
            className={`${ui.secondaryBtn} flex-1`}
          >
            {copied ? "Copiado" : "Copiar endereço"}
          </button>
          <button
            type="button"
            disabled={checking}
            onClick={onRemove}
            className={ui.dangerBtn}
          >
            {checking ? "Verificando..." : "Apagar"}
          </button>
        </div>
      </div>
    </li>
  );
}
