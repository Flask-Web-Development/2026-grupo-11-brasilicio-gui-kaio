import Link from "next/link";

import { ui } from "@/lib/ui";

import type { Tag } from "@/types/tag";

type TagPickerProps = {
  tags: Tag[];
  selected: string[];
  onToggle: (tagId: string) => void;
  loading?: boolean;
  error?: string;
};

// tags do post (dá para escolher várias)
export default function TagPicker({
  tags,
  selected,
  onToggle,
  loading = false,
  error = "",
}: TagPickerProps) {
  return (
    <fieldset className="min-w-0 py-4">
      <legend className="text-sm text-slate-500">Tags</legend>
      <div className="mt-2">
        {loading ? (
          <p className="text-sm text-slate-500">Carregando tags...</p>
        ) : tags.length === 0 ? (
          <p className="text-sm text-slate-500">
            Nenhuma tag cadastrada.{" "}
            <Link
              href="/admin/dashboard/tags"
              className="font-medium text-green-800 underline underline-offset-2"
            >
              Criar tags
            </Link>
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => {
              const active = selected.includes(tag.tag_id);
              return (
                <button
                  key={tag.tag_id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggle(tag.tag_id)}
                  className={ui.chip(active)}
                >
                  {tag.name}
                </button>
              );
            })}
          </div>
        )}
        {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
      </div>
    </fieldset>
  );
}
