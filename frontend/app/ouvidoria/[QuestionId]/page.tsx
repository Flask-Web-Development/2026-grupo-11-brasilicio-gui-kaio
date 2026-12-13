import type { Metadata } from "next";

import QuestionPage from "./QuestionPage";

export const metadata: Metadata = {
  title: "Solicitação da Ouvidoria",
};

export default async function Page({
  params,
}: {
  params: Promise<{ QuestionId: string }>;
}) {
  const { QuestionId } = await params;

  return <QuestionPage questionId={QuestionId} />;
}
