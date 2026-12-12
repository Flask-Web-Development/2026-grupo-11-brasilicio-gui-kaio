import type { ReactNode } from "react";

type AuthLayoutProps = {
  hero: ReactNode; // conteúdo da coluna verde (só em telas grandes)
  eyebrow?: string; // linha pequena acima do título do card
  title: string;
  description: string;
  contentClassName?: string; // espaço vertical da coluna do card
  children: ReactNode; // o form
};

// tela de login: coluna verde à esquerda + card bege com o form
export default function AuthLayout({
  hero,
  eyebrow,
  title,
  description,
  contentClassName = "py-12",
  children,
}: AuthLayoutProps) {
  return (
    <div className="grid h-full grid-cols-1 bg-black lg:grid-cols-2">
      <div className="hidden bg-linear-115 from-[#0A2B20] via-[#0A2B20] to-[#061A13] px-10 lg:flex lg:flex-col lg:justify-center">
        <div className="flex flex-col">{hero}</div>
      </div>

      <div
        className={`flex items-center justify-center px-6 sm:px-10 ${contentClassName}`}
      >
        <div className="w-full max-w-sm rounded-2xl bg-[#F5F1E6] p-8 shadow-2xl">
          {eyebrow && (
            <p className="mb-1 text-xs font-medium text-[#0F3D2E]">{eyebrow}</p>
          )}
          <h2 className="text-2xl font-bold text-black">{title}</h2>
          <p className="mt-2 text-sm text-[#5b5347]">{description}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
