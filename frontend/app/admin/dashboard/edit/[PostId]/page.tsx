import type { Metadata } from "next";

import EditPostPage from "./EditPostPage";

export const metadata: Metadata = {
  title: "Admin: Editar Post",
};

export default async function Page({
  params,
}: {
  params: Promise<{ PostId: string }>;
}) {
  const { PostId } = await params;

  return <EditPostPage PostId={PostId} />;
}
