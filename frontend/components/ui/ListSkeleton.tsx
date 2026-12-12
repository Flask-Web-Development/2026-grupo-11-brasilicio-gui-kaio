import { ui } from "@/lib/ui";

type ListSkeletonProps = {
  label: string; // lido por leitores de tela, ex.: "Carregando posts"
  rows?: number;
  lines: string[]; // tamanho de cada barra, ex.: ["h-4 w-24", "h-5 w-2/3"]
};

export default function ListSkeleton({
  label,
  rows = 3,
  lines,
}: ListSkeletonProps) {
  return (
    <ul
      className={`${ui.panel} animate-pulse divide-y divide-slate-200 motion-reduce:animate-none`}
      role="status"
      aria-label={label}
    >
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="space-y-3 p-5">
          {lines.map((size, j) => (
            <div key={j} className={`${size} rounded bg-slate-200`} />
          ))}
        </li>
      ))}
    </ul>
  );
}
