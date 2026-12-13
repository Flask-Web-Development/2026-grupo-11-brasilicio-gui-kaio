"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";

import DetailLayout from "@/components/layout/DetailLayout";
import PageShell from "@/components/layout/PageShell";
import Alert from "@/components/ui/Alert";
import DetailError from "@/components/ui/DetailError";
import DetailSkeleton from "@/components/ui/DetailSkeleton";

import { useAsyncData } from "@/hooks/useAsyncData";
import { useCurrentUser } from "@/hooks/useCurrentUser";

import {
  createMessage,
  deleteQuestion,
  getQuestionById,
  getQuestionMessages,
  updateMessage,
  updateQuestion,
} from "@/lib/api/endpoints/ombudsman";
import { getUser } from "@/lib/api/endpoints/users";
import { errorMessage } from "@/lib/errors";
import { getQuestionPermissions } from "@/lib/ombudsman";

import { OmbudsmanQuestionStatus } from "@/types/ombudsman";

import MessageThread from "./_components/MessageThread";
import QuestionActions from "./_components/QuestionActions";
import QuestionHero from "./_components/QuestionHero";
import QuestionInfo from "./_components/QuestionInfo";
import ReplyForm from "./_components/ReplyForm";

// conversa de uma solicitação da Ouvidoria (aluno e admin)
export default function QuestionPage({ questionId }: { questionId: string }) {
  const router = useRouter();
  const { user, loaded: userLoaded } = useCurrentUser();

  const fetchThread = useCallback(
    () =>
      Promise.all([
        getQuestionById(questionId),
        getQuestionMessages(questionId),
      ]),
    [questionId],
  );
  const { data, error: loadError, retry, reload } = useAsyncData(
    fetchThread,
    `ombudsman:thread:${questionId}`,
  );
  const [question, messages] = data ?? [null, []];

  // o admin consulta os dados de identificação do solicitante (se falhar, não aparece)
  const requesterId = user?.isAdmin ? question?.user_id : undefined;
  const fetchRequester = useCallback(
    () => (requesterId ? getUser(requesterId) : Promise.resolve(null)),
    [requesterId],
  );
  const { data: requester } = useAsyncData(fetchRequester);

  const [actionError, setActionError] = useState("");
  const [acting, setActing] = useState(false);

  // responde na conversa; devolve se deu certo (o campo só é limpo nesse caso)
  async function sendMessage(content: string) {
    setActionError("");
    try {
      await createMessage(questionId, { content });
      await reload();
      return true;
    } catch (e) {
      setActionError(errorMessage(e));
      return false;
    }
  }

  async function saveQuestion(content: string) {
    await updateQuestion(questionId, { content });
    await reload();
  }

  async function saveMessage(messageId: string, content: string) {
    await updateMessage(messageId, { content });
    await reload();
  }

  // o admin fecha ou reabre; o solicitante oculta e volta para a lista dele
  async function changeStatusOrHide() {
    if (!question) return false;
    setActionError("");
    setActing(true);
    try {
      if (user?.isAdmin) {
        await updateQuestion(questionId, {
          status:
            question.status === OmbudsmanQuestionStatus.FECHADO
              ? OmbudsmanQuestionStatus.RESPONDIDO
              : OmbudsmanQuestionStatus.FECHADO,
        });
        await reload();
      } else {
        await deleteQuestion(questionId);
        router.push("/ouvidoria");
      }
      return true;
    } catch (e) {
      setActionError(errorMessage(e));
      return false;
    } finally {
      setActing(false);
    }
  }

  // espera também o usuário: sem ele, "Você" e "Solicitante" sairiam trocados
  if (!question || !userLoaded) {
    if (!loadError) {
      return (
        <DetailSkeleton
          label="Carregando solicitação"
          heroLines={[
            "h-9 w-56 rounded-full",
            "mt-5 h-6 w-40 rounded",
            "mt-3 h-9 w-full max-w-2xl rounded",
          ]}
          bodyLines={["w-full", "w-5/6", "w-2/3"]}
        />
      );
    }

    return (
      <DetailError
        title="Não foi possível abrir esta solicitação."
        message={loadError}
        onRetry={retry}
        backHref="/ouvidoria"
        backLabel="Voltar para a Ouvidoria"
      />
    );
  }

  const permissions = getQuestionPermissions(user, question);
  const bannerError = actionError || loadError;

  return (
    <PageShell>
      <QuestionHero
        question={question}
        isAdmin={permissions.isAdmin}
        hidden={permissions.hidden}
      />

      <DetailLayout
        asideLabel="Informações da solicitação"
        aside={
          <>
            <QuestionInfo
              question={question}
              showRequester={permissions.isAdmin}
              requester={requester}
            />
            {permissions.canAct && (
              <QuestionActions
                className="mt-4"
                kind={
                  permissions.isAdmin
                    ? permissions.closed
                      ? "reopen"
                      : "close"
                    : "hide"
                }
                acting={acting}
                onOpen={() => setActionError("")}
                onConfirm={changeStatusOrHide}
              />
            )}
          </>
        }
      >
        <article className="rounded-2xl border border-slate-300 bg-white p-6 sm:p-10">
          {permissions.hidden && (
            <Alert tone="neutral" className="mb-6">
              Esta solicitação foi ocultada e não aceita novas mensagens.
            </Alert>
          )}

          {bannerError && <Alert className="mb-6">{bannerError}</Alert>}

          <MessageThread
            question={question}
            messages={messages}
            user={user}
            permissions={permissions}
            onSaveQuestion={saveQuestion}
            onSaveMessage={saveMessage}
          />

          {!permissions.hidden && (
            <ReplyForm
              staffReply={permissions.staffReply}
              closed={permissions.closed}
              onSend={sendMessage}
            />
          )}
        </article>
      </DetailLayout>
    </PageShell>
  );
}
