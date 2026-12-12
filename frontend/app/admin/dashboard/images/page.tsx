import type { Metadata } from "next";

import ImagesPage from "./ImagesPage";

export const metadata: Metadata = {
  title: "Admin: Galeria de Imagens",
};

export default function Page() {
  return <ImagesPage />;
}
