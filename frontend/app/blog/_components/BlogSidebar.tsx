import ChipGroup from "@/components/ui/ChipGroup";

import { ui } from "@/lib/ui";

import type { Tag } from "@/types/tag";

type BlogSidebarProps = {
  search: string;
  onSearchChange: (search: string) => void;
  onSearchSubmit: () => void; // Enter: busca sem esperar
  tags: Tag[];
  tagId: string; // "" = todas
  onTagChange: (tagId: string) => void;
  shown: number;
  total: number | null; // null enquanto a primeira página não chega
};

// coluna da esquerda do blog: título, busca, filtro por tag e contador
export default function BlogSidebar({
  search,
  onSearchChange,
  onSearchSubmit,
  tags,
  tagId,
  onTagChange,
  shown,
  total,
}: BlogSidebarProps) {
  return (
    <div className={`${ui.panel} p-6 lg:sticky lg:top-24 lg:self-start`}>
      <h2 className="text-3xl font-extrabold tracking-tight text-green-950">
        Publicações
      </h2>
      <p className="mt-3 text-slate-600">
        O que acontece no campus Parnamirim, contado por quem participa.
      </p>

      <form
        role="search"
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          onSearchSubmit();
        }}
      >
        <label htmlFor="blog-search" className="sr-only">
          Buscar publicações
        </label>
        <input
          id="blog-search"
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar publicações"
          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-slate-700 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
        />
      </form>

      {tags.length > 0 && (
        <ChipGroup
          options={[
            { value: "", label: "Todas" },
            ...tags.map((t) => ({ value: String(t.tag_id), label: t.name })),
          ]}
          value={tagId}
          onChange={onTagChange}
          label="Filtrar por tag"
          className="mt-4"
        />
      )}

      <p
        className="mt-6 border-t border-slate-200 pt-4 text-sm text-slate-500"
        aria-live="polite"
      >
        {shown} de {total ?? "…"}
      </p>
    </div>
  );
}
