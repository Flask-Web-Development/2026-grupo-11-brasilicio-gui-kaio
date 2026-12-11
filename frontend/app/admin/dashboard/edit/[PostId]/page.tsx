import type { Metadata } from "next";
import Header from "@/components/Header";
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

  return (
    <div className="grid grid-rows-[5rem_1fr] md:grid-rows-[4rem_1fr] min-h-screen">
      <div className="sticky top-0 z-100">
        <Header />
      </div>

      <div>
        <EditPostPage PostId={PostId} />
      </div>
    </div>
  );
}
