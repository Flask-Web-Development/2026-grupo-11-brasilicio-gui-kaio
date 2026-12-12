import type { ReactNode } from "react";

import { display } from "@/lib/fonts";

type PageShellProps = {
  children: ReactNode;
  className?: string; // classes extras (ex.: "flex flex-col")
};

// fundo e fonte das páginas: ocupa toda a altura abaixo do Header
export default function PageShell({ children, className = "" }: PageShellProps) {
  return (
    <div
      className={`${display.className} min-h-[calc(100svh-5rem)] bg-slate-200 text-slate-700 md:min-h-[calc(100svh-4rem)] ${className}`}
    >
      {children}
    </div>
  );
}
