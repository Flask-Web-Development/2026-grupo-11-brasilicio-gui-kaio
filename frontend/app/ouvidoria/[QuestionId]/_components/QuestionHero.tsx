import PageHero from "@/components/layout/PageHero";
import BackLink from "@/components/ui/BackLink";
import Badge from "@/components/ui/Badge";

import { statusLabel, statusTone, typeLabel } from "@/lib/labels/ombudsman";
import { ui } from "@/lib/ui";

import type { OmbudsmanQuestion } from "@/types/ombudsman";

type QuestionHeroProps = {
  question: OmbudsmanQuestion;
  isAdmin: boolean; // volta para a lista do painel em vez da lista do aluno
  hidden: boolean;
};

// topo da solicitação: voltar, status, tipo e assunto
export default function QuestionHero({ question, isAdmin, hidden }: QuestionHeroProps) {
  return (
    <PageHero>
      <BackLink href={isAdmin ? "/admin/dashboard/ouvidoria" : "/ouvidoria"}>
        {isAdmin ? "Voltar para a Ouvidoria" : "Voltar para minhas solicitações"}
      </BackLink>

      <div className="mt-5 max-w-3xl">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge tone={statusTone(question.status)}>
            {statusLabel(question.status)}
          </Badge>
          <Badge tone="border-green-100/40 text-green-100" outline>
            {typeLabel(question.type)}
          </Badge>
          {hidden && <Badge tone={ui.tone.dark}>Oculta</Badge>}
        </div>

        <h1 className="text-balance text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
          {question.title}
        </h1>
      </div>
    </PageHero>
  );
}
