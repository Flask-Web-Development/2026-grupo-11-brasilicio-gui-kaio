import type { ReactNode } from "react";

type DetailLayoutProps = {
  aside: ReactNode; // barra lateral (informações, configurações)
  asideLabel: string; // nome da barra lateral para leitores de tela
  children: ReactNode; // conteúdo principal
  wide?: boolean; // coluna principal mais larga (post do blog)
};

// página de detalhe: conteúdo e barra lateral; em telas grandes a barra fica
// à direita e acompanha a rolagem, no celular ela vem antes do conteúdo
export default function DetailLayout({
  aside,
  asideLabel,
  children,
  wide = false,
}: DetailLayoutProps) {
  return (
    <div
      className={`mx-auto grid w-full ${wide ? "max-w-6xl" : "max-w-5xl"} gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-10 lg:py-12`}
    >
      <aside
        aria-label={asideLabel}
        className="lg:order-last lg:sticky lg:top-24 lg:self-start"
      >
        {aside}
      </aside>

      <div className="min-w-0 lg:order-first">{children}</div>
    </div>
  );
}
