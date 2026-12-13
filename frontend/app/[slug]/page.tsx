import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isValidSlug } from "@/lib/slug";
import { fetchBackend } from "@/lib/server/backend";

import PostPage from "./PostPage";

// Post público em /<slug>. Rotas fixas (/blog, /admin, /auth...) têm
// prioridade sobre esta; por isso esses nomes são proibidos como slug (lib/slug).
type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  if (!isValidSlug(slug)) return { title: "Página não encontrada" };

  try {
    const res = await fetchBackend(`posts/public/${encodeURIComponent(slug)}`);
    const post: { title?: string } = await res.json();
    return { title: post.title ?? "Publicação" };
  } catch {
    return { title: "Publicação" };
  }
}

export default async function Page({ params }: Params) {
  const { slug } = await params;
  // ex.: /favicon.ico ou /qualquer.coisa: nem chega a buscar no backend
  if (!isValidSlug(slug)) notFound();

  return <PostPage slug={slug} />;
}
