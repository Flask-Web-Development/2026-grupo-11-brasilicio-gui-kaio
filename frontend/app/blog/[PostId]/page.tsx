import type { Metadata } from "next";

import { fetchBackend } from "@/lib/server/backend";

import Header from "@/components/Header";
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

  return (
    <div className="grid grid-rows-[5rem_1fr] md:grid-rows-[4rem_1fr] min-h-screen">
      <div className="sticky top-0 z-100">
        <Header />
      </div>

      <div>
        <PostPage id={PostId} />
      </div>
    </div>
  );
}
