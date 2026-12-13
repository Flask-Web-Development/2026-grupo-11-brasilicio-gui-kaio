import type { Metadata } from "next";

import CreatePostPage from "./CreatePostPage";

export const metadata: Metadata = {
  title: "Admin: Novo Post",
};

export default function Page() {
  return <CreatePostPage />;
}
