import type { Metadata } from "next";

import QuestionPage from "./QuestionPage";

export const metadata: Metadata = {
  title: "Solicitação da Ouvidoria",
};

export default function Page() {
  return <QuestionPage />;
}
