import { permanentRedirect } from "next/navigation";

import { postHref } from "@/lib/posts";

// endereço antigo dos posts (/blog/<slug>): redireciona (308) para /<slug>,
// para links já compartilhados continuarem funcionando
export default async function Page({
  params,
}: {
  params: Promise<{ PostId: string }>;
}) {
  const { PostId } = await params;
  permanentRedirect(postHref(PostId));
}
