import type { Metadata } from "next";

import BlogPage from "./BlogPage";

export const metadata: Metadata = {
  title: "Blog",
};

export default function Page() {
  return <BlogPage />;
}
