import type { Metadata } from "next";
import Header from "@/components/Header";
import AdminLogin from "./AdminLoginPage";

export const metadata: Metadata = {
  title: "Acesso Administrativo",
};

export default async function Page() {
  return (
    <div className="grid grid-rows-[5rem_1fr] md:grid-rows-[4rem_1fr] min-h-screen">
      <div className="sticky top-0 z-100">
        <Header />
      </div>

      <div>
        <AdminLogin />
      </div>
    </div>
  );
}
