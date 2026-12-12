import type { ReactNode } from "react";

import Header from "@/components/layout/Header";

// estrutura de todas as páginas: cabeçalho fixo no topo + conteúdo
export default function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen grid-rows-[5rem_1fr] md:grid-rows-[4rem_1fr]">
      <div className="sticky top-0 z-100">
        <Header />
      </div>

      <div>{children}</div>
    </div>
  );
}
