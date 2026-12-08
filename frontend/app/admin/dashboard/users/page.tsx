import Header from "@/components/Header";
import UsersPage from "./UsersPage";

export default async function Page() {
  return (
    <div className="grid grid-rows-[5rem_1fr] md:grid-rows-[4rem_1fr] min-h-screen">
      <div className="sticky top-0 z-100">
        <Header />
      </div>

      <div>
        <UsersPage />
      </div>
    </div>
  );
}
