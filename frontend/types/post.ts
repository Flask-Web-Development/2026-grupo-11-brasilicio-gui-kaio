import type { Tag } from "./tag";

export enum PostStatus {
  RASCUNHO = "RASCUNHO",
  PUBLICADO = "PUBLICADO",
}

export enum PostImageUsageType {
  THUMBNAIL = "THUMBNAIL",
  CONTENT = "CONTENT",
}

export type PostImageCreate = {
  image_id: string;
  usage_type?: PostImageUsageType;
  position?: number | null;
  width?: number | null;
  height?: number | null;
  alt?: string | null;
};

export type PostImage = {
  post_image_id: string;
  image_id: string | null;
  usage_type: PostImageUsageType;
  position: number | null;
  width: number | null;
  height: number | null;
  alt: string | null;
};

export type PostCreate = {
  slug: string;
  title: string;
  subtitle?: string | null;
  content: string;
  is_fixed?: boolean;
  status?: PostStatus;
  tags?: string[];
  images?: PostImageCreate[];
  /** URL http(s) da capa; null ou "" remove a capa. */
  thumbnail_url?: string | null;
  /** texto alternativo da capa; null ou "" apaga */
  thumbnail_alt?: string | null;
  /** enquadramento da capa (lib/cover); null = padrão */
  thumbnail_focus_x?: number | null;
  thumbnail_focus_y?: number | null;
  thumbnail_zoom?: number | null;
  /** formato da capa: largura / altura (0.5 a 2); null = 16:9 */
  thumbnail_aspect?: number | null;
};

export type PostUpdate = {
  slug?: string;
  title?: string;
  subtitle?: string | null;
  content?: string;
  is_fixed?: boolean;
  status?: PostStatus;
  tags?: string[];
  images?: PostImageCreate[];
  /** URL http(s) da capa; null ou "" remove a capa. */
  thumbnail_url?: string | null;
  /** texto alternativo da capa; null ou "" apaga */
  thumbnail_alt?: string | null;
  /** enquadramento da capa (lib/cover); null = padrão, omitir mantém */
  thumbnail_focus_x?: number | null;
  thumbnail_focus_y?: number | null;
  thumbnail_zoom?: number | null;
  /** formato da capa: largura / altura (0.5 a 2); null = 16:9 */
  thumbnail_aspect?: number | null;
};

export type Post = {
  post_id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  content: string;
  is_fixed: boolean;
  status: PostStatus;
  tags: Tag[];
  post_images: PostImage[];
  thumbnail_url: string | null;
  thumbnail_alt: string | null;
  thumbnail_focus_x: number | null;
  thumbnail_focus_y: number | null;
  thumbnail_zoom: number | null;
  thumbnail_aspect: number | null;
  created_at: string | null;
  published_at: string | null;
  published_by: string | null;
  published_by_name: string | null;
  updated_at: string | null;
  updated_by: string | null;
  updated_by_name: string | null;
  deleted_at: string | null;
  deleted_by: string | null;
  deleted_by_name: string | null;
};

export type PublicPost = Pick<
  Post,
  | "post_id"
  | "slug"
  | "title"
  | "subtitle"
  | "content"
  | "is_fixed"
  | "status"
  | "tags"
  | "post_images"
  | "thumbnail_url"
  | "thumbnail_alt"
  | "thumbnail_focus_x"
  | "thumbnail_focus_y"
  | "thumbnail_zoom"
  | "thumbnail_aspect"
  | "published_at"
  | "published_by_name"
  | "updated_at"
  | "updated_by_name"
>;

export type PostSummary = {
  post_id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  excerpt: string;
  is_fixed: boolean;
  status: PostStatus;
  tags: Tag[];
  post_images: PostImage[];
  thumbnail_url: string | null;
  thumbnail_alt: string | null;
  thumbnail_focus_x: number | null;
  thumbnail_focus_y: number | null;
  thumbnail_zoom: number | null;
  thumbnail_aspect: number | null;
  published_at: string | null;
  published_by_name: string | null;
  updated_at: string | null;
  updated_by_name: string | null;
};

export type PostPage = {
  items: PostSummary[];
  page: number;
  per_page: number;
  total: number;
  has_next: boolean;
};

export type PostDashboard = {
  total: number;
  published: number;
  drafts: number;
  recent_posts: Post[];
};
