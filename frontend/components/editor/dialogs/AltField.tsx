import { useId } from "react";

import { ui } from "@/lib/ui";

type AltFieldProps = {
  value: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
};

// texto alternativo: lido por leitores de tela no lugar da imagem
export default function AltField({
  value,
  onChange,
  autoFocus = false,
}: AltFieldProps) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        Descrição da imagem
      </label>
      <textarea
        id={id}
        rows={2}
        maxLength={500}
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Ex.: Estudantes na quadra do campus durante os jogos internos"
        aria-describedby={`${id}-help`}
        className={`${ui.input} mt-2 py-2 text-sm`}
      />
      <p id={`${id}-help`} className="mt-1 text-sm text-slate-500">
        Lida por leitores de tela no lugar da imagem. Deixe vazio se ela for só
        decorativa.
      </p>
    </div>
  );
}
