import type { Metadata } from "next";

import DashboardPage from "./DashboardPage";

export const metadata: Metadata = {
  title: "Admin: Posts",
};

export default function Page() {
  return <DashboardPage />;
}
