import type { Metadata } from "next";

import TrashPage from "./TrashPage";

export const metadata: Metadata = {
  title: "Lixeira de posts",
};

export default function Page() {
  return <TrashPage />;
}
