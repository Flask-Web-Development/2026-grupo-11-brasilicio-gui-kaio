import Link from "next/link";
import { BiImage, BiSolidEdit, BiSolidTrash } from "react-icons/bi";

import CoverImage from "@/components/ui/CoverImage";
import TagList from "@/components/ui/TagList";

import { coverCrop } from "@/lib/cover";
import { editLine, isPublished, postHref, publicationLine } from "@/lib/posts";
import { ui } from "@/lib/ui";

import type { Post } from "@/types/post";

import PinToggle from "./PinToggle";
import StatusToggle from "./StatusToggle";

type AdminPostItemProps = {
  post: Post;
  busy: boolean;
  onDelete: () => void;
  onToggleStatus: () => void;
  onTogglePin: () => void;
};

// um post na lista do painel: capa, status, título, tags, autoria e ações
export default function AdminPostItem({
  post,
  busy,
  onDelete,
  onToggleStatus,
  onTogglePin,
}: AdminPostItemProps) {
  const published = isPublished(post);
  const edited = editLine(post);

  return (
    <li
      className={`flex flex-col gap-4 border-l-4 p-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6 ${
        post.is_fixed ? "border-amber-400" : "border-transparent"
      }`}
    >
      <div className="flex min-w-0 gap-4">
        {/* capa com o mesmo enquadramento do blog; sem capa, um espaço vazio mantém o alinhamento */}
        {post.thumbnail_url ? (
          <CoverImage
            src={post.thumbnail_url}
            alt=""
            crop={coverCrop(post)}
            loading="lazy"
            className="aspect-video w-24 shrink-0 self-start rounded-lg sm:w-36"
          />
        ) : (
          <div
            className="flex aspect-video w-24 shrink-0 items-center justify-center self-start rounded-lg bg-slate-100 text-slate-400 sm:w-36"
            title="Post sem capa"
          >
            <BiImage size={24} aria-hidden="true" />
          </div>
        )}

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusToggle
              published={published}
              busy={busy}
              onClick={onToggleStatus}
            />
            {published && (
              <PinToggle
                fixed={post.is_fixed}
                busy={busy}
                onClick={onTogglePin}
              />
            )}
          </div>

          <p className="mt-2 line-clamp-2 text-lg font-bold leading-snug text-green-950">
            {post.title}
          </p>
          <p className="mt-0.5 truncate text-sm text-slate-500">/{post.slug}</p>

          {post.tags.length > 0 && <TagList tags={post.tags} className="mt-2" />}

          <p className="mt-2 text-sm text-slate-500">{publicationLine(post)}</p>
          {edited && <p className="text-sm text-slate-500">{edited}</p>}
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap gap-2">
        {published && (
          <Link href={postHref(post.slug)} className={ui.secondaryBtn}>
            Ver no blog
          </Link>
        )}
        <Link
          href={`/admin/dashboard/edit/${post.post_id}`}
          className={ui.secondaryBtn}
        >
          <BiSolidEdit size={18} aria-hidden="true" />
          Editar
        </Link>
        <button type="button" onClick={onDelete} className={ui.dangerBtn}>
          <BiSolidTrash size={18} aria-hidden="true" />
          Excluir
        </button>
      </div>
    </li>
  );
}
