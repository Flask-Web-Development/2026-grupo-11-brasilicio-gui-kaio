import type { ReactNode } from "react";

type MetaItemProps = {
  label: string;
  children: ReactNode; // valor principal, em destaque
  details?: ReactNode[]; // linhas extras, menores (valores vazios são ignorados)
};

// um item da MetaList
export default function MetaItem({ label, children, details = [] }: MetaItemProps) {
  return (
    <div className="py-4">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="mt-1 wrap-break-word font-semibold text-green-950">
        {children}
      </dd>
      {details.filter(Boolean).map((detail, i) => (
        <dd key={i} className="wrap-anywhere text-sm text-slate-600">
          {detail}
        </dd>
      ))}
    </div>
  );
}
