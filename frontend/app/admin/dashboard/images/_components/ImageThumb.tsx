import { useState } from "react";

// miniatura 16:9; se a imagem não carregar, mostra um aviso no lugar
export default function ImageThumb({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex aspect-video w-full items-center justify-center overflow-hidden bg-slate-100">
      {failed ? (
        <span className="px-3 text-center text-sm text-slate-500">
          Imagem indisponível
        </span>
      ) : (
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      )}
    </div>
  );
}
