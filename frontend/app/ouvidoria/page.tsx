import type { Metadata } from "next";

import OmbudsmanPage from "./OmbudsmanPage";

export const metadata: Metadata = {
  title: "Ouvidoria",
};

export default function Page() {
  return <OmbudsmanPage />;
}
