import Link from "next/link";
import type { ReactNode } from "react";

import { ui } from "@/lib/ui";

type ErrorStateProps = {
  title?: string; // com título: versão "página" (post/solicitação que não abriu)
  message: ReactNode;
  onRetry?: () => void;
  backHref?: string;
  backLabel?: string;
  className?: string; // só margem (ex.: "mb-4")
};

// caixa vermelha de erro de carregamento, com "Tentar novamente"
export default function ErrorState({
  title,
  message,
  onRetry,
  backHref,
  backLabel,
  className = "",
}: ErrorStateProps) {
  return (
    <div
      className={`flex flex-col items-start ${title ? "gap-4" : "gap-3"} rounded-2xl border border-red-200 bg-white p-6 ${className}`}
    >
      {title && <p className="text-xl font-bold text-green-950">{title}</p>}
      <p className="text-sm text-red-700">{message}</p>

      {(onRetry || backHref) && (
        <div className="flex flex-wrap gap-3">
          {onRetry && (
            <button type="button" onClick={onRetry} className={ui.secondaryBtn}>
              Tentar novamente
            </button>
          )}
          {backHref && (
            <Link href={backHref} className={ui.secondaryBtn}>
              {backLabel}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
