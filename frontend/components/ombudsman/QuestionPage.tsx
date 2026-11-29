"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Bricolage_Grotesque, Source_Serif_4 } from "next/font/google";

import { ui } from "@/components/admin/AdminShell";
import {
  statusLabel,
  statusTone,
  typeLabel,
} from "@/components/ombudsman/labels";
import {
  createMessage,
  deleteQuestion,
  getQuestionById,
  getQuestionMessages,
  updateMessage,
  updateQuestion,
} from "@/lib/api/endpoints/ombudsman";
import { getCurrentUser, type CurrentUser } from "@/lib/api/endpoints/auth";
import { getUser } from "@/lib/api/endpoints/users";
import type { OmbudsmanMessage, OmbudsmanQuestion } from "@/types/ombudsman";
import type { User } from "@/types/user";

const display = Bricolage_Grotesque({ subsets: ["latin"] });
const reading = Source_Serif_4({ subsets: ["latin"] });

const shell = `${display.className} min-h-[calc(100svh-5rem)] bg-slate-200 text-slate-700 md:min-h-[calc(100svh-4rem)]`;

const textarea = `w-full rounded-xl border border-slate-300 bg-white p-4 text-slate-700 placeholder:text-slate-400 ${ui.focus}`;

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : "Erro desconhecido";

const fmt = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      })
    : "-";

const time = (iso: string | null | undefined) => (iso ? Date.parse(iso) : 0);

function MessageBlock({
  author,
  fromStaff,
  createdAt,
  updatedAt,
  content,
  canEdit,
  onSave,
}: {
  author: string;
  fromStaff: boolean;
  createdAt: string | null;
  updatedAt: string | null;
  content: string;
  canEdit: boolean;
  onSave: (content: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(content);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    const next = draft.trim();
    if (!next) {
      setError("A mensagem não pode ficar vazia.");
      return;
    }
    if (next === content) {
      setEditing(false);
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave(next);
      setEditing(false);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <li
      className={`border-l-4 pl-4 sm:pl-5 ${
        fromStaff ? "border-green-700" : "border-slate-300"
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p className="font-semibold text-green-950">{author}</p>
        <p className="text-sm text-slate-500">
          <time dateTime={createdAt ?? undefined}>{fmt(createdAt)}</time>
          {updatedAt ? `, editada em ${fmt(updatedAt)}` : ""}
        </p>
      </div>

      {editing ? (
        <div className="mt-3">
          <label htmlFor="edit-message" className="sr-only">
            Editar mensagem
          </label>
          <textarea
            id="edit-message"
            autoFocus
            rows={5}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className={`${textarea} resize-y`}
          />
          {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={save}
              className={ui.primaryBtn}
            >
              {saving ? "Salvando..." : "Salvar"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setDraft(content);
                setError("");
                setEditing(false);
              }}
              className={ui.secondaryBtn}
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <>
          <div
            className={`${reading.className} mt-2 max-w-prose whitespace-pre-wrap wrap-break-word text-lg leading-8 text-slate-700`}
          >
            {content}
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={() => {
                setDraft(content);
                setEditing(true);
              }}
              className={`mt-2 rounded text-sm font-medium text-green-800 underline underline-offset-2 ${ui.focus}`}
            >
              Editar
            </button>
          )}
        </>
      )}
    </li>
  );
}

function QuestionSkeleton() {
  return (
    <div
      className={`${shell} animate-pulse motion-reduce:animate-none`}
      role="status"
    >
      <span className="sr-only">Carregando solicitação</span>
      <div className="bg-green-950">
        <div className="mx-auto w-full max-w-5xl px-4 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-6">
          <div className="h-9 w-56 rounded-full bg-green-900" />
          <div className="mt-5 h-6 w-40 rounded bg-green-900" />
          <div className="mt-3 h-9 w-full max-w-2xl rounded bg-green-900" />
        </div>
      </div>
      <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-10 lg:py-12">
        <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-6 sm:p-10 lg:order-first">
          <div className="h-5 w-full rounded bg-slate-200" />
          <div className="h-5 w-5/6 rounded bg-slate-200" />
          <div className="h-5 w-2/3 rounded bg-slate-200" />
        </div>
        <div className="space-y-4 lg:order-last">
          <div className="h-12 rounded bg-slate-300" />
          <div className="h-12 rounded bg-slate-300" />
        </div>
      </div>
    </div>
  );
}

// "QuestionId" pode vir por prop (page.tsx) ou da própria rota
export default function QuestionPage({
  QuestionId: idProp,
}: {
  QuestionId?: string;
}) {
  const router = useRouter();
  const params = useParams<{ QuestionId?: string }>();
  const QuestionId = idProp ?? params.QuestionId ?? "";

  const [user, setUser] = useState<CurrentUser | null>(null);
  const [question, setQuestion] = useState<OmbudsmanQuestion | null>(null);
  const [messages, setMessages] = useState<OmbudsmanMessage[]>([]);
  const [requester, setRequester] = useState<User | null>(null);

  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");

  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const [confirming, setConfirming] = useState(false);
  const [acting, setActing] = useState(false);

  const load = useCallback(async () => {
    if (!QuestionId) return;
    setLoadError("");
    try {
      // o papel do usuário fica disponível mesmo se a solicitação falhar ao carregar
      const mePromise = getCurrentUser();
      mePromise.then(setUser).catch(() => {});

      const [me, q, m] = await Promise.all([
        mePromise,
        getQuestionById(QuestionId),
        getQuestionMessages(QuestionId),
      ]);
      setUser(me);
      setQuestion(q);
      setMessages(m);
      // o admin consulta os dados de identificação do solicitante
      if (me?.isAdmin)
        getUser(q.user_id)
          .then(setRequester)
          .catch(() => {});
    } catch (e) {
      setLoadError(errorMessage(e));
    }
  }, [QuestionId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSend() {
    const value = text.trim();
    if (!value) return;
    setActionError("");
    setSending(true);
    try {
      await createMessage(QuestionId, { content: value });
      setText("");
      await load();
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setSending(false);
    }
  }

  // mesmo endpoint, efeito diferente conforme o papel: admin fecha, aluno oculta
  async function handleCloseOrHide() {
    const admin = user?.isAdmin === true;
    setActionError("");
    setActing(true);
    try {
      await deleteQuestion(QuestionId);
      if (admin) {
        setConfirming(false);
        await load();
      } else {
        router.push("/ouvidoria");
      }
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setActing(false);
    }
  }

  // destino do botão de voltar: admin -> painel; usuário -> página base da Ouvidoria
  const isAdmin = user?.isAdmin === true;
  const backHref = isAdmin ? "/admin/dashboard/ouvidoria" : "/ouvidoria";
  const backLabel = isAdmin
    ? "Voltar para o painel da Ouvidoria"
    : "Voltar para a Ouvidoria";

  if (!question) {
    if (!loadError) return <QuestionSkeleton />;
    return (
      <div className={shell}>
        <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
          <div className="flex flex-col items-start gap-4 rounded-2xl border border-red-200 bg-white p-6">
            <p className="text-xl font-bold text-green-950">
              Não foi possível abrir esta solicitação.
            </p>
            <p className="text-sm text-red-700">{loadError}</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={load} className={ui.secondaryBtn}>
                Tentar novamente
              </button>
              <Link href={backHref} className={ui.secondaryBtn}>
                {backLabel}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isOwner = user?.username === question.user_id;
  const hidden = question.deleted_at !== null;
  const closed = String(question.status) === "FECHADO";
  const canCloseOrHide = !hidden && (isAdmin ? !closed : isOwner);
  // admin atendendo a solicitação de outra pessoa
  const asAdmin = isAdmin && !isOwner;

  const thread = [...messages].sort(
    (a, b) => time(a.created_at) - time(b.created_at)
  );

  const authorOf = (userId: string) =>
    userId === user?.username
      ? asAdmin
        ? "Você (administração)"
        : "Você"
      : userId === question.user_id
        ? "Solicitante"
        : "Administração";

  const bannerError = actionError || loadError;

  return (
    <div className={shell}>
      <header className="bg-green-950">
        <div className="mx-auto w-full max-w-5xl px-4 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={backHref}
              className="inline-flex items-center gap-2 rounded-full border border-green-100/40 bg-green-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-green-100 hover:bg-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              <span aria-hidden="true" className="text-lg leading-none">
                ←
              </span>
              {backLabel}
            </Link>

            {asAdmin && (
              <p className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-green-950">
                Visão do administrador
              </p>
            )}
          </div>

          <div className="mt-5 max-w-3xl">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md px-2 py-0.5 text-xs font-semibold ${statusTone(question.status)}`}
              >
                {statusLabel(question.status)}
              </span>
              <span className="rounded-md border border-green-100/40 px-2 py-0.5 text-xs font-medium text-green-100">
                {typeLabel(question.type)}
              </span>
              {hidden && (
                <span className="rounded-md bg-slate-700 px-2 py-0.5 text-xs font-semibold text-white">
                  Oculta
                </span>
              )}
            </div>

            <h1 className="text-balance text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
              {question.title}
            </h1>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-10 lg:py-12">
        <aside
          aria-label="Informações da solicitação"
          className="lg:order-last lg:sticky lg:top-24 lg:self-start"
        >
          <dl className="divide-y divide-slate-300 border-y border-slate-300">
            <div className="py-4">
              <dt className="text-sm text-slate-500">Status</dt>
              <dd className="mt-1 font-semibold text-green-950">
                {statusLabel(question.status)}
              </dd>
            </div>
            <div className="py-4">
              <dt className="text-sm text-slate-500">Tipo</dt>
              <dd className="mt-1 font-semibold text-green-950">
                {typeLabel(question.type)}
              </dd>
            </div>
            <div className="py-4">
              <dt className="text-sm text-slate-500">Enviada em</dt>
              <dd className="mt-1 font-semibold text-green-950">
                <time dateTime={question.created_at ?? undefined}>
                  {fmt(question.created_at)}
                </time>
              </dd>
            </div>

            {isAdmin && (
              <div className="py-4">
                <dt className="text-sm text-slate-500">Solicitante</dt>
                <dd className="mt-1 wrap-break-word font-semibold text-green-950">
                  {requester?.name ?? "(sem nome)"}
                </dd>
                <dd className="text-sm text-slate-600">
                  Matrícula {question.user_id}
                </dd>
                {requester?.email && (
                  <dd className="break-all text-sm text-slate-600">
                    {requester.email}
                  </dd>
                )}
                {requester?.course && (
                  <dd className="text-sm text-slate-600">{requester.course}</dd>
                )}
              </div>
            )}
          </dl>

          {canCloseOrHide && (
            <div className="mt-4">
              {!confirming ? (
                <button
                  type="button"
                  onClick={() => {
                    setActionError("");
                    setConfirming(true);
                  }}
                  className={`${ui.dangerBtn} w-full`}
                >
                  {isAdmin ? "Fechar solicitação" : "Ocultar solicitação"}
                </button>
              ) : (
                <div className={`${ui.panel} p-4`}>
                  <p className="font-semibold text-green-950">
                    {isAdmin
                      ? "Fechar esta solicitação?"
                      : "Ocultar esta solicitação?"}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {isAdmin
                      ? "Se o solicitante enviar uma nova mensagem, ela é reaberta."
                      : "Ela some da sua lista, é fechada e não recebe novas mensagens. Isso não pode ser desfeito."}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={acting}
                      onClick={() => setConfirming(false)}
                      className={ui.secondaryBtn}
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={acting}
                      onClick={handleCloseOrHide}
                      className={ui.dangerSolidBtn}
                    >
                      {acting ? "Aguarde..." : isAdmin ? "Fechar" : "Ocultar"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>

        <article className="min-w-0 rounded-2xl border border-slate-300 bg-white p-6 sm:p-10 lg:order-first">
          {hidden && (
            <p className="mb-6 rounded-xl border border-slate-300 bg-slate-100 p-4 text-sm text-slate-700">
              Esta solicitação foi ocultada e não aceita novas mensagens.
            </p>
          )}

          {bannerError && (
            <p
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              {bannerError}
            </p>
          )}

          <ul className="space-y-8">
            <MessageBlock
              author={isOwner ? "Você" : "Solicitante"}
              fromStaff={false}
              createdAt={question.created_at}
              updatedAt={null}
              content={question.content}
              canEdit={isOwner && !hidden}
              onSave={async (content) => {
                await updateQuestion(QuestionId, { content });
                await load();
              }}
            />

            {thread.map((m) => (
              <MessageBlock
                key={m.ombudsman_message_id}
                author={authorOf(m.user_id)}
                fromStaff={m.user_id !== question.user_id}
                createdAt={m.created_at}
                updatedAt={m.updated_at}
                content={m.content}
                canEdit={m.user_id === user?.username && !hidden}
                onSave={async (content) => {
                  await updateMessage(m.ombudsman_message_id, { content });
                  await load();
                }}
              />
            ))}
          </ul>

          {thread.length === 0 && (
            <p className="mt-8 text-sm text-slate-500">
              {asAdmin
                ? "Nenhuma mensagem ainda."
                : "A equipe ainda não respondeu. A resposta aparece aqui."}
            </p>
          )}

          {!hidden && (
            <form
              className={
                asAdmin
                  ? "mt-8 rounded-xl border border-green-200 bg-green-50 p-5"
                  : "mt-8 border-t border-slate-200 pt-6"
              }
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
            >
              {asAdmin && (
                <>
                  <h2 className="text-lg font-bold text-green-950">
                    Responder como administrador
                  </h2>
                  <p className="mt-1 text-sm text-slate-700">
                    O solicitante vê sua resposta como uma mensagem da
                    Administração.
                  </p>
                </>
              )}

              <label
                htmlFor="reply"
                className={`mb-2 block text-sm font-medium text-slate-700 ${asAdmin ? "mt-4" : ""}`}
              >
                {asAdmin ? "Sua resposta" : "Sua mensagem"}
              </label>
              <textarea
                id="reply"
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={
                  asAdmin ? "Escreva a resposta ao solicitante" : "Escreva sua mensagem"
                }
                className={`${textarea} resize-y`}
              />
              <p className="mt-2 text-sm text-slate-600">
                {asAdmin
                  ? "Ao enviar, a solicitação passa para Respondida."
                  : closed
                    ? "Esta solicitação está fechada. Ao enviar, ela é reaberta e volta para Aguardando resposta."
                    : "Ao enviar, a solicitação volta para Aguardando resposta."}
              </p>
              <div className="mt-4">
                <button
                  type="submit"
                  disabled={sending || !text.trim()}
                  className={ui.primaryBtn}
                >
                  {sending
                    ? "Enviando..."
                    : asAdmin
                      ? "Enviar resposta"
                      : "Enviar mensagem"}
                </button>
              </div>
            </form>
          )}
        </article>
      </div>
    </div>
  );
}