import type { Metadata } from "next";

import TagsPage from "./TagsPage";

export const metadata: Metadata = {
  title: "Admin: Tags",
};

export default function Page() {
  return <TagsPage />;
}
