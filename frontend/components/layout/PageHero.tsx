import type { ReactNode } from "react";

// faixa verde do topo das páginas de detalhe (post, solicitação, editor de post)
export default function PageHero({ children }: { children: ReactNode }) {
  return (
    <header className="bg-green-950">
      <div className="mx-auto w-full max-w-5xl px-4 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-6">
        {children}
      </div>
    </header>
  );
}
