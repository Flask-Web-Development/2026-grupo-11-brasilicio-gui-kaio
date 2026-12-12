import type { Metadata } from "next";

import ProfileLoginPage from "./ProfileLoginPage";

export const metadata: Metadata = {
  title: "Login",
};

export default function Page() {
  return <ProfileLoginPage />;
}
