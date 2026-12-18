import { formatShortDate } from "@/lib/format";

import { PostStatus, type Post, type PostUpdate } from "@/types/post";

// troca de status pela lista do painel: despublicar também desafixa
// (o banco só aceita post fixado se ele estiver publicado)
export const statusChangePayload = (post: Pick<Post, "status">): PostUpdate =>
  post.status === PostStatus.PUBLICADO
    ? { status: PostStatus.RASCUNHO, is_fixed: false }
    : { status: PostStatus.PUBLICADO };

// filtro de status da lista do painel ("" = todos)
export type PostStatusFilter = "" | PostStatus;

export const isPublished = (post: Pick<Post, "status">) =>
  post.status === PostStatus.PUBLICADO;

// endereço público do post
export const postHref = (slug: string) => `/${encodeURIComponent(slug)}`;

// autor exibido no blog (regra da API): quem editou por último; se nunca editou, quem publicou
export const authorName = (
  post: Pick<Post, "updated_by_name" | "published_by_name">,
) => post.updated_by_name ?? post.published_by_name;

// linha de data da lista do painel:
// "Publicado por Fulano em 12/12/2026", "Rascunho · publicado antes em 10/12/2026"
// (despublicado: a data original volta se for republicado) ou "Rascunho criado em 08/12/2026"
export const publicationLine = (post: Post) => {
  if (isPublished(post) && post.published_at)
    return `Publicado${post.published_by_name ? ` por ${post.published_by_name}` : ""} em ${formatShortDate(post.published_at)}`;
  if (post.published_at)
    return `Rascunho · publicado antes em ${formatShortDate(post.published_at)}`;
  if (post.created_at)
    return `Rascunho criado em ${formatShortDate(post.created_at)}`;
  return "Ainda não publicado";
};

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
