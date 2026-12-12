import { formatShortDate } from "@/lib/format";

import { PostStatus, type Post } from "@/types/post";

// filtro de status da lista do painel ("" = todos)
export type PostStatusFilter = "" | PostStatus;

export const isPublished = (post: Pick<Post, "status">) =>
  post.status === PostStatus.PUBLICADO;

// endereço público do post
export const postHref = (slug: string) => `/blog/${encodeURIComponent(slug)}`;

// autor exibido no blog (regra da API): quem editou por último; se nunca editou, quem publicou
export const authorName = (
  post: Pick<Post, "updated_by_name" | "published_by_name">,
) => post.updated_by_name ?? post.published_by_name;

// "Publicado por Fulano em 12/12/2026" (lista do painel)
export const publicationLine = (post: Post) =>
  post.published_at
    ? `Publicado${post.published_by_name ? ` por ${post.published_by_name}` : ""} em ${formatShortDate(post.published_at)}`
    : "Ainda não publicado";

// "Editado por Fulano em 12/12/2026" (só quando alguém editou)
export const editLine = (post: Post) =>
  post.updated_at && post.updated_by_name
    ? `Editado por ${post.updated_by_name} em ${formatShortDate(post.updated_at)}`
    : null;

// busca do painel (título, slug ou autor) + filtro de status
export function filterPosts(
  posts: Post[],
  query: string,
  status: PostStatusFilter,
) {
  const normalized = query.trim().toLowerCase();
  return posts.filter(
    (post) =>
      (!status || post.status === status) &&
      (!normalized ||
        post.title.toLowerCase().includes(normalized) ||
        post.slug.toLowerCase().includes(normalized) ||
        (post.published_by_name ?? "").toLowerCase().includes(normalized)),
  );
}
