import type { ReactNode } from "react";

// lista de informações da barra lateral (rótulo + valor), com divisórias;
// os itens são MetaItem
export default function MetaList({ children }: { children: ReactNode }) {
  return (
    <dl className="divide-y divide-slate-300 border-y border-slate-300">
      {children}
    </dl>
  );
}
