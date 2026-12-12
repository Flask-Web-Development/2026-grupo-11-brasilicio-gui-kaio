import { ui } from "@/lib/ui";

import type { PostDashboard } from "@/types/post";

// contadores do topo do painel ("–" enquanto carrega)
export default function StatsTiles({ stats }: { stats: PostDashboard | null }) {
  const tiles: [string, number | undefined][] = [
    ["Total", stats?.total],
    ["Publicados", stats?.published],
    ["Rascunhos", stats?.drafts],
  ];

  return (
    <dl className={`${ui.panel} grid grid-cols-3 divide-x divide-slate-200`}>
      {tiles.map(([label, value]) => (
        <div key={label} className="flex flex-col-reverse px-4 py-5 sm:px-6">
          <dt className="mt-1 text-sm text-slate-500">{label}</dt>
          <dd className="text-3xl font-extrabold tracking-tight text-green-950">
            {value ?? "–"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
