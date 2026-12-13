import type { ReactEventHandler } from "react";

import { coverImageStyle, type CoverCrop } from "@/lib/cover";

type CoverImageProps = {
  src: string;
  alt: string;
  crop: CoverCrop;
  className?: string; // tamanho e forma da caixa (ex.: "aspect-video w-full rounded-xl")
  loading?: "lazy" | "eager";
  onError?: ReactEventHandler<HTMLImageElement>;
};

// capa de post recortada pelo enquadramento salvo (foco + zoom)
export default function CoverImage({
  src,
  alt,
  crop,
  className = "",
  loading,
  onError,
}: CoverImageProps) {
  return (
    <div className={`overflow-hidden bg-slate-100 ${className}`}>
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
