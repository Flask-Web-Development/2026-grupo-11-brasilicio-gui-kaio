import type { Tag } from "@/types/tag";

type TagListProps = {
  tags: Tag[];
  activeId?: string; // tag destacada (ex.: a escolhida no filtro do blog)
  outline?: boolean; // com borda e fundo branco (barra lateral do post)
  className?: string; // só margem (ex.: "mt-2")
};

// tags de um post
export default function TagList({
  tags,
  activeId,
  outline = false,
  className = "",
}: TagListProps) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label="Tags">
      {tags.map((tag) => {
        const tone = outline
          ? "border border-slate-300 bg-white text-slate-600"
          : tag.tag_id === activeId
            ? "bg-green-100 text-green-800"
            : "bg-slate-100 text-slate-600";
        return (
          <li
            key={tag.tag_id}
            className={`rounded-md px-2 py-0.5 text-xs font-medium ${tone}`}
          >
            {tag.name}
          </li>
        );
      })}
    </ul>
  );
}
