import Link from "next/link";

import Badge from "@/components/ui/Badge";
import TagList from "@/components/ui/TagList";

import { reading } from "@/lib/fonts";
import { formatLongDate } from "@/lib/format";
import { authorName, postHref } from "@/lib/posts";
import { ui } from "@/lib/ui";

import type { PostSummary } from "@/types/post";

type PostCardProps = {
  post: PostSummary;
  activeTagId: string; // tag do filtro, destacada entre as tags do post
};

// publicação na lista do blog: capa (se tiver), título, resumo, tags, data e autor
export default function PostCard({ post, activeTagId }: PostCardProps) {
  const author = authorName(post);

  return (
    <Link
      href={postHref(post.slug)}
      className={`group flex flex-col gap-4 border-l-4 p-5 transition-colors hover:bg-slate-50 focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-green-700 sm:flex-row sm:gap-6 sm:p-6 ${
        post.is_fixed ? "border-amber-400" : "border-transparent"
      }`}
    >
      {/* sem capa, o card fica só com o texto */}
      {post.thumbnail_url && (
        <div className="aspect-video w-full overflow-hidden rounded-xl bg-slate-100 sm:w-56 sm:shrink-0 sm:self-start">
          <img
            src={post.thumbnail_url}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
        </div>
      )}

      <div className="min-w-0 flex-1">
        {post.is_fixed && (
          <Badge tone={ui.tone.warning} className="mb-3 inline-block">
            Fixado
          </Badge>
        )}

        <h3 className="text-xl font-bold leading-snug tracking-tight text-green-950 transition-colors group-hover:text-green-700 sm:text-2xl">
          {post.title}
        </h3>

        <p
          className={`${reading.className} mt-2 line-clamp-2 max-w-prose text-lg leading-relaxed text-slate-600`}
        >
          {post.subtitle || post.excerpt}
        </p>

        {post.tags.length > 0 && (
          <TagList tags={post.tags} activeId={activeTagId} className="mt-3" />
        )}

        <p className="mt-3 text-sm text-slate-500">
          {formatLongDate(post.published_at) ?? "Data não informada"}
          {author ? `, por ${author}` : ""}
        </p>
      </div>
    </Link>
  );
}
