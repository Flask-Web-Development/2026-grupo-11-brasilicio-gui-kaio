import { coverCrop, DEFAULT_COVER_CROP, type CoverCrop } from "@/lib/cover";

import { PostStatus, type Post } from "@/types/post";

// valores do formulário de post (criação e edição)
export type PostFormValues = {
  title: string;
  slug: string;
  subtitle: string;
  content: string;
  status: PostStatus;
  isFixed: boolean;
  tags: string[];
  thumbnailUrl: string;
  thumbnailAlt: string;
  thumbnailCrop: CoverCrop; // formato e enquadramento da capa (lib/cover)
};

export const EMPTY_POST_FORM: PostFormValues = {
  title: "",
  slug: "",
  subtitle: "",
  content: "",
  status: PostStatus.RASCUNHO,
  isFixed: false,
  tags: [],
  thumbnailUrl: "",
  thumbnailAlt: "",
  thumbnailCrop: DEFAULT_COVER_CROP,
};

// post do backend -> valores iniciais do formulário de edição
export const postToFormValues = (post: Post): PostFormValues => ({
  title: post.title,
  slug: post.slug,
  subtitle: post.subtitle ?? "",
  content: post.content,
  status: post.status,
  isFixed: post.is_fixed,
  tags: post.tags.map((t) => t.tag_id),
  thumbnailUrl: post.thumbnail_url ?? "",
  thumbnailAlt: post.thumbnail_alt ?? "",
  thumbnailCrop: coverCrop(post),
});

// corpo enviado para createPost / updatePost
// (autor e datas vêm do token: não enviar published_by etc.)
export const toPayload = (v: PostFormValues) => ({
  slug: v.slug,
  title: v.title,
  subtitle: v.subtitle || null,
  content: v.content,
  is_fixed: v.isFixed,
  status: v.status,
  tags: v.tags,
  // sempre enviado: "" vira null e remove a capa no backend
  thumbnail_url: v.thumbnailUrl || null,
  thumbnail_alt: v.thumbnailUrl ? v.thumbnailAlt || null : null,
  thumbnail_focus_x: v.thumbnailUrl ? v.thumbnailCrop.x : null,
  thumbnail_focus_y: v.thumbnailUrl ? v.thumbnailCrop.y : null,
  thumbnail_zoom: v.thumbnailUrl ? v.thumbnailCrop.zoom : null,
  thumbnail_aspect: v.thumbnailUrl ? v.thumbnailCrop.aspect : null,
});
