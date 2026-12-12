import type { CurrentUser } from "@/lib/api/endpoints/auth";

import {
  OmbudsmanQuestionStatus,
  type OmbudsmanQuestion,
} from "@/types/ombudsman";

// o que quem está vendo a solicitação pode fazer nela
export function getQuestionPermissions(
  user: CurrentUser | null,
  question: OmbudsmanQuestion,
) {
  const isAdmin = user?.isAdmin === true;
  const isOwner = user?.username === question.user_id;
  const hidden = question.deleted_at !== null;
  const closed = question.status === OmbudsmanQuestionStatus.FECHADO;

  return {
    isAdmin,
    isOwner,
    hidden,
    closed,
    // admin fecha ou reabre depois de responder; o solicitante oculta a própria solicitação
    canAct:
      !hidden &&
      (isAdmin
        ? question.status === OmbudsmanQuestionStatus.RESPONDIDO || closed
        : isOwner),
    // a equipe respondendo a solicitação de outra pessoa
    staffReply: isAdmin && !isOwner,
  };
}

export type QuestionPermissions = ReturnType<typeof getQuestionPermissions>;

// autor de cada mensagem, do ponto de vista de quem está vendo
export function messageAuthor(
  authorId: string,
  user: CurrentUser | null,
  question: OmbudsmanQuestion,
) {
  if (authorId === user?.username) return "Você";
  return authorId === question.user_id ? "Solicitante" : "Administração";
}
