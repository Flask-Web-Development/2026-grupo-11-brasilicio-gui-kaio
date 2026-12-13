import ChipGroup from "@/components/ui/ChipGroup";
import SearchInput from "@/components/ui/SearchInput";

import type { PostStatusFilter } from "@/lib/posts";

import { PostStatus } from "@/types/post";

const STATUS_OPTIONS: { value: PostStatusFilter; label: string }[] = [
  { value: "", label: "Todos" },
  { value: PostStatus.PUBLICADO, label: "Publicados" },
  { value: PostStatus.RASCUNHO, label: "Rascunhos" },
];

type PostFiltersProps = {
  query: string;
  onQueryChange: (query: string) => void;
  status: PostStatusFilter;
  onStatusChange: (status: PostStatusFilter) => void;
  shown: number;
  total: number;
};

// busca e filtro de status da lista de posts
export default function PostFilters({
  query,
  onQueryChange,
  status,
  onStatusChange,
  shown,
  total,
}: PostFiltersProps) {
  return (
    <div className="mt-6 flex flex-col gap-3">
      <SearchInput
        value={query}
        onChange={onQueryChange}
        placeholder="Buscar por título, slug ou autor"
        label="Buscar posts"
      />

      <ChipGroup
        options={STATUS_OPTIONS}
        value={status}
        onChange={onStatusChange}
        label="Filtrar por status"
      >
        <span className="ml-auto text-sm text-slate-500" aria-live="polite">
          {shown} de {total}
        </span>
      </ChipGroup>
    </div>
  );
}
