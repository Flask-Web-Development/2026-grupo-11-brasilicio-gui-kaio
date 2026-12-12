import MetaItem from "@/components/ui/MetaItem";
import MetaList from "@/components/ui/MetaList";

import { formatDateTime } from "@/lib/format";
import { statusLabel, typeLabel } from "@/lib/labels/ombudsman";

import type { OmbudsmanQuestion } from "@/types/ombudsman";
import type { User } from "@/types/user";

type QuestionInfoProps = {
  question: OmbudsmanQuestion;
  showRequester: boolean; // só o admin vê quem enviou
  requester?: User | null; // dados do solicitante (podem não ter carregado)
};

// barra lateral: status, tipo, data e, para o admin, os dados do solicitante
export default function QuestionInfo({
  question,
  showRequester,
  requester,
}: QuestionInfoProps) {
  return (
    <MetaList>
      <MetaItem label="Status">{statusLabel(question.status)}</MetaItem>
      <MetaItem label="Tipo">{typeLabel(question.type)}</MetaItem>
      <MetaItem label="Enviada em">
        <time dateTime={question.created_at}>
          {formatDateTime(question.created_at) ?? "-"}
        </time>
      </MetaItem>

      {showRequester && (
        <MetaItem
          label="Solicitante"
          details={[
            `Matrícula ${question.user_id}`,
            requester?.email,
            requester?.course,
          ]}
        >
          {requester?.name ?? "(sem nome)"}
        </MetaItem>
      )}
    </MetaList>
  );
}
