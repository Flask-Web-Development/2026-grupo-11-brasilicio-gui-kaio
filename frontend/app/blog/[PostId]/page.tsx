import type { Metadata } from "next";

import { fetchBackend } from "@/lib/server/backend";

import PostPage from "./PostPage";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ PostId: string }>;
}): Promise<Metadata> {
  const { PostId } = await params;

  try {
    const res = await fetchBackend(
      `posts/public/${encodeURIComponent(PostId)}`,
    );

    const post: { title?: string; subtitle?: string | null } = await res.json();

    return { title: post.title ?? "Publicação" };
  } catch {
    return { title: "Publicação" };
  }
}

export default async function Page({
  params,
}: {
  params: Promise<{ PostId: string }>;
}) {
  const { PostId } = await params;

  return <PostPage slug={PostId} />;
}
