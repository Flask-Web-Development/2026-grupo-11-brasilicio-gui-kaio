import { useState } from "react";

// prévia da imagem dentro das janelas do editor
export default function ImagePreview({ src }: { src: string }) {
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);

  return (
    <div className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg border border-slate-300 bg-slate-100">
      {brokenSrc === src ? (
        <p className="p-3 text-center text-sm text-red-700">
          Não foi possível carregar a imagem deste endereço.
        </p>
      ) : (
        <img
          key={src}
          src={src}
          alt=""
          className="size-full object-contain"
          onError={() => setBrokenSrc(src)}
        />
      )}
    </div>
  );
}
