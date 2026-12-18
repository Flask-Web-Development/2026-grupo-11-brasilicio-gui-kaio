import type { ReactEventHandler } from "react";

import { coverImageStyle, type CoverCrop } from "@/lib/cover";

type CoverImageProps = {
  src: string;
  alt: string;
  crop: CoverCrop;
  className?: string; // largura e forma da caixa (ex.: "w-full rounded-xl"); a altura vem do formato
  // altura máxima (CSS); a largura diminui junto para manter o formato
  maxHeight?: string;
  loading?: "lazy" | "eager";
  onError?: ReactEventHandler<HTMLImageElement>;
};

// capa de post no formato salvo, recortada pelo enquadramento (foco + zoom)
export default function CoverImage({
  src,
  alt,
  crop,
  className = "",
  maxHeight,
  loading,
  onError,
}: CoverImageProps) {
  return (
    <div
      className={`overflow-hidden bg-slate-100 ${className}`}
      style={{
        aspectRatio: crop.aspect,
        maxWidth: maxHeight ? `calc(${maxHeight} * ${crop.aspect})` : undefined,
      }}
    >
      <img
        src={src}
        alt={alt}
        loading={loading}
        onError={onError}
        draggable={false}
        style={coverImageStyle(crop)}
        className="size-full object-cover"
      />
    </div>
  );
}
