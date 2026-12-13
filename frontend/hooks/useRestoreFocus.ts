import { useEffect, useState } from "react";

// ao sair da tela, devolve o foco para `target`
export function useRestoreFocus(target?: HTMLElement | null) {
  // guardado na 1ª renderização, antes do autoFocus do modal tirar o foco do botão
  const [opener] = useState(() =>
    typeof document === "undefined"
      ? null
      : (document.activeElement as HTMLElement | null),
  );

  useEffect(() => {
    const element = target ?? opener;
    return () => element?.focus();
  }, [target, opener]);
}
