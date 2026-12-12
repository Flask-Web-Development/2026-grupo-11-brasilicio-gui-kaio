import { useState, type RefObject } from "react";

import { UPLOADED_IMAGE_PREFIX, parseImageSrc } from "@/lib/imageUpload";
import { ui } from "@/lib/ui";

type ThumbnailFieldProps = {
  url: string;
  alt: string;
  onUrlChange: (url: string) => void;
  onAltChange: (alt: string) => void;
  onUpload: () => void;
  onRemove: () => void;
  uploading: boolean;
  uploadError: string;
  inputRef: RefObject<HTMLInputElement | null>;
};

// imagem de capa: endereço colado ou arquivo enviado, prévia e texto alternativo
export default function ThumbnailField({
  url,
  alt,
  onUrlChange,
  onAltChange,
  onUpload,
  onRemove,
  uploading,
  uploadError,
  inputRef,
}: ThumbnailFieldProps) {
  // URL cuja imagem falhou ao carregar na prévia (só um aviso, não impede salvar)
  const [brokenUrl, setBrokenUrl] = useState("");

  const preview = url.trim() ? parseImageSrc(url) : null;
  // imagem do próprio sistema (upload ou galeria): não mostra o endereço interno
  const isUploaded = url.trim().startsWith(UPLOADED_IMAGE_PREFIX);

  return (
    <div className="py-4">
      <label htmlFor="post-thumbnail" className="text-sm text-slate-500">
        Imagem de capa (opcional)
      </label>
      {isUploaded ? (
        <p className="mt-2 text-sm font-medium text-green-900">
          Imagem enviada. Para usar outra, remova a capa ou envie um novo
          arquivo.
        </p>
      ) : (
        <input
          ref={inputRef}
          id="post-thumbnail"
          type="text"
          inputMode="url"
          value={url}
          onChange={(e) => onUrlChange(e.target.value)}
          placeholder="https://..."
          aria-describedby="post-thumbnail-help"
          className={`${ui.input} mt-2 text-sm`}
        />
      )}

      {preview && (
        <div className="mt-3 aspect-video w-full overflow-hidden rounded-lg border border-slate-300 bg-slate-100">
          {brokenUrl === preview ? (
            <p className="flex size-full items-center justify-center p-3 text-center text-sm text-red-700">
              Não foi possível carregar a imagem deste endereço.
            </p>
          ) : (
            <img
              key={preview}
              src={preview}
              alt="Prévia da imagem de capa"
              className="size-full object-cover"
              onError={() => setBrokenUrl(preview)}
            />
          )}
        </div>
      )}

      <button
        type="button"
        onClick={onUpload}
        disabled={uploading}
        className={`${ui.secondaryBtn} mt-3 w-full`}
      >
        {uploading ? "Enviando..." : "Enviar do computador"}
      </button>
      {uploadError && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {uploadError}
        </p>
      )}
      <p id="post-thumbnail-help" className="mt-2 text-sm text-slate-500">
        Cole um endereço ou envie um arquivo (JPEG, PNG, WebP ou GIF, até 4
        MB). Aparece no card do blog e no topo do post.
      </p>

      {preview && (
        <>
          <label
            htmlFor="post-thumbnail-alt"
            className="mt-4 block text-sm text-slate-500"
          >
            Descrição da imagem de capa
          </label>
          <textarea
            id="post-thumbnail-alt"
            rows={2}
            maxLength={500}
            value={alt}
            onChange={(e) => onAltChange(e.target.value)}
            placeholder="Ex.: Estudantes na quadra do campus durante os jogos internos"
            className={`${ui.input} mt-2 py-2 text-sm`}
          />
          <p className="mt-1 text-sm text-slate-500">
            Lida por leitores de tela no topo do post. Descreva o que a imagem
            mostra; deixe vazio se for só decorativa.
          </p>
        </>
      )}

      {url && (
        <button
          type="button"
          onClick={onRemove}
          className={`${ui.secondaryBtn} mt-3 w-full`}
        >
          Remover capa
        </button>
      )}
    </div>
  );
}
