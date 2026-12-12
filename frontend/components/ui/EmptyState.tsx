import type { ReactNode } from "react";

import { ui } from "@/lib/ui";

type EmptyStateProps = {
  title?: string;
  description?: ReactNode;
  action?: { label: string; onClick: () => void }; // ex.: "Limpar filtros"
  align?: "center" | "start";
};

// lista vazia ou busca sem resultado
export default function EmptyState({
  title,
  description,
  action,
  align = "center",
}: EmptyStateProps) {
  const layout =
    align === "center" ? "items-center p-8 text-center" : "items-start p-6";

  return (
    <div className={`${ui.panel} flex flex-col gap-3 ${layout}`}>
      <div>
        {title && <p className="text-lg font-bold text-green-950">{title}</p>}
        {description && (
          <p className={`${title ? "mt-1 " : ""}text-slate-600`}>
            {description}
          </p>
        )}
      </div>

      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className={ui.secondaryBtn}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
