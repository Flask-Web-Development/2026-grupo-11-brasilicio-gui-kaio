import type { Metadata } from "next";

import ProfileLoginPage from "./ProfileLoginPage";

export const metadata: Metadata = {
  title: "Login",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const { erro } = await searchParams;
  return <ProfileLoginPage suapError={erro === "suap"} />;
}
