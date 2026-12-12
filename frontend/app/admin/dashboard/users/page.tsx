import type { Metadata } from "next";

import UsersPage from "./UsersPage";

export const metadata: Metadata = {
  title: "Admin: Lista de Usuários",
};

export default function Page() {
  return <UsersPage />;
}
