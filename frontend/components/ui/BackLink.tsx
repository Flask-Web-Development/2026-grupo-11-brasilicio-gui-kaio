import Link from "next/link";
import type { ReactNode } from "react";
import { FiChevronLeft } from "react-icons/fi";

type BackLinkProps = {
  href: string;
  children: ReactNode; // ex.: "Voltar para publicações"
};

// botão "Voltar para..." usado sobre a faixa verde
export default function BackLink({ href, children }: BackLinkProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 rounded-full border border-green-100/40 bg-green-900 px-4 py-2 text-sm font-semibold text-white cursor-pointer transition-colors duration-150 hover:border-green-100 hover:bg-green-800 active:bg-green-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
    >
      <FiChevronLeft size={20} aria-hidden="true" />
      {children}
    </Link>
  );
}
