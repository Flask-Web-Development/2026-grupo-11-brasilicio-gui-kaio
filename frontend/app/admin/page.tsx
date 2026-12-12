import type { Metadata } from "next";

import AdminLogin from "./AdminLoginPage";

export const metadata: Metadata = {
  title: "Acesso Administrativo",
};

export default function Page() {
  return <AdminLogin />;
}
