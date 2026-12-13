import { useEffect, useRef, useState } from "react";

// Copia um texto e lembra, por alguns segundos, qual item foi copiado
// (para mostrar "Copiado"). copy() devolve false se o navegador não deixar.
export function useCopyToClipboard(resetMs = 2000) {
  const [copiedId, setCopiedId] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // limpa o timer ao sair da página
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function copy(id: string, text: string): Promise<boolean> {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard indisponível");
      await navigator.clipboard.writeText(text);
    } catch {
      return false;
    }
    setCopiedId(id);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopiedId(""), resetMs);
    return true;
  }

  return { copiedId, copy };
}
