import MetaItem from "@/components/ui/MetaItem";
import MetaList from "@/components/ui/MetaList";
import TagList from "@/components/ui/TagList";

import { formatLongDate } from "@/lib/format";
import { authorName } from "@/lib/posts";

import type { PublicPost } from "@/types/post";

// barra lateral do post: autor, datas e tags
export default function PostMeta({ post }: { post: PublicPost }) {
  const author = authorName(post);
  const published = formatLongDate(post.published_at);
  const edited = formatLongDate(post.updated_at);

  return (
    <MetaList>
      {author && <MetaItem label="Autor">{author}</MetaItem>}

      <MetaItem label="Publicado em">
        {published ? (
          <time dateTime={post.published_at ?? undefined}>{published}</time>
        ) : (
          "Data não informada"
        )}
      </MetaItem>

      {edited && edited !== published && (
        <MetaItem label="Atualizado em">
          <time dateTime={post.updated_at ?? undefined}>{edited}</time>
        </MetaItem>
      )}

      {post.tags.length > 0 && (
        <MetaItem label="Tags">
          <TagList tags={post.tags} outline className="mt-1" />
        </MetaItem>
      )}
    </MetaList>
  );
}
