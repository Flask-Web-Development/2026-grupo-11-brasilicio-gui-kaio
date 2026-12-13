import type { RefObject } from "react";

import { ui } from "@/lib/ui";

type SlugFieldProps = {
  value: string;
  invalid: boolean;
  editing: boolean; // post já existente: mudar o slug quebra links antigos
  onChange: (value: string) => void;
  onBlur: () => void;
  onGenerate: () => void; // "Gerar a partir do título"
  inputRef: RefObject<HTMLInputElement | null>;
};

// endereço do post no blog (/blog/<slug>)
export default function SlugField({
  value,
  invalid,
  editing,
  onChange,
  onBlur,
  onGenerate,
  inputRef,
}: SlugFieldProps) {
  return (
    <div className="py-4">
      <label htmlFor="post-slug" className="text-sm text-slate-500">
        Endereço (slug)
      </label>
      <input
        ref={inputRef}
        id="post-slug"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        aria-invalid={invalid}
        aria-describedby="post-slug-help"
        className={`${ui.input} mt-2 text-sm`}
      />
      <p id="post-slug-help" className="mt-2 text-sm text-slate-500">
        Use apenas letras minúsculas, números e hífen (-). Espaços viram hífen.
      </p>
      <p className="mt-2 break-all text-sm text-slate-500">
        /blog/{value || "…"}
      </p>
      <button
        type="button"
        onClick={onGenerate}
        className={`${ui.secondaryBtn} mt-3 w-full`}
      >
        Gerar a partir do título
      </button>
      {editing && (
        <p className="mt-2 text-sm text-slate-500">
          Mudar o slug quebra os links antigos do post.
        </p>
      )}
    </div>
  );
}
