import { ui } from "@/lib/ui";

// carregamento da galeria: três cartões vazios
export default function ImageGridSkeleton() {
  return (
    <ul
      className="grid animate-pulse grid-cols-1 gap-4 motion-reduce:animate-none sm:grid-cols-2 xl:grid-cols-3"
      role="status"
      aria-label="Carregando imagens"
    >
      {[0, 1, 2].map((i) => (
        <li key={i} className={`${ui.panel} overflow-hidden`}>
          <div className="aspect-video bg-slate-200" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-2/3 rounded bg-slate-200" />
            <div className="h-4 w-full rounded bg-slate-200" />
          </div>
        </li>
      ))}
    </ul>
  );
}
