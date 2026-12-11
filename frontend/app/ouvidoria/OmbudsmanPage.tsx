"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";

import { ui } from "@/components/admin/AdminShell";
import {
  statusLabel,
  statusTone,
  typeLabel,
} from "@/components/ombudsman/labels";
import { createQuestion, getQuestions } from "@/lib/api/endpoints/ombudsman";
import {
  OmbudsmanQuestionType,
  type OmbudsmanQuestion,
} from "@/types/ombudsman";

const display = Bricolage_Grotesque({ subsets: ["latin"] });

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : "Erro desconhecido";

const fmtDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("pt-BR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-";

const time = (iso: string | null | undefined) => (iso ? Date.parse(iso) : 0);

const field = `w-full rounded-xl border border-slate-300 bg-white p-4 text-slate-700 placeholder:text-slate-400 ${ui.focus}`;

export default function OmbudsmanPage() {
  const [questions, setQuestions] = useState<OmbudsmanQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [type, setType] = useState<OmbudsmanQuestionType>(
    OmbudsmanQuestionType.DUVIDA,
  );
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoadError("");
    try {
      setQuestions(await getQuestions());
    } catch (e) {
      setLoadError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function retry() {
    setLoading(true);
    load();
  }

  async function handleCreate() {
    setFormError("");
    setNotice("");

    if (!title.trim() || !content.trim()) {
      setFormError("Título e mensagem são obrigatórios.");
      return;
    }

    setSending(true);
    try {
      await createQuestion({
        title: title.trim(),
        content: content.trim(),
        type,
      });
      setTitle("");
      setContent("");
      setType(OmbudsmanQuestionType.DUVIDA);
      setNotice(
        "Solicitação enviada. Ela aparece na lista abaixo, aguardando resposta.",
      );
      await load();
    } catch (e) {
      setFormError(errorMessage(e));
    } finally {
      setSending(false);
    }
  }

  const sorted = [...questions].sort(
    (a, b) => time(b.created_at) - time(a.created_at),
  );

  return (
    <div
      className={`${display.className} min-h-[calc(100svh-5rem)] bg-slate-200 text-slate-700 md:min-h-[calc(100svh-4rem)]`}
    >
      <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[17rem_1fr] lg:gap-8 lg:py-12">
        <div className={`${ui.panel} p-6 lg:sticky lg:top-24 lg:self-start`}>
          <h2 className="text-3xl font-extrabold tracking-tight text-green-950">
            Ouvidoria
          </h2>
          <p className="mt-3 text-slate-600">
            Envie dúvidas, sugestões, reclamações ou denúncias sobre o campus. A
            resposta chega aqui, na própria solicitação.
          </p>
          <p
            className="mt-6 border-t border-slate-200 pt-4 text-sm text-slate-500"
            aria-live="polite"
          >
            {loading
              ? "…"
              : `${questions.length} ${questions.length === 1 ? "solicitação" : "solicitações"}`}
          </p>
        </div>

        <div className="min-w-0 space-y-6">
          <form
            className={`${ui.panel} p-6`}
            onSubmit={(e) => {
              e.preventDefault();
              handleCreate();
            }}
          >
            <h3 className="text-xl font-bold text-green-950">
              Nova solicitação
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Sua solicitação não é anônima: a equipe da Ouvidoria vê quem
              enviou.
            </p>

            <fieldset className="mt-5 min-w-0">
              <legend className="mb-2 text-sm font-medium text-slate-700">
                Tipo
              </legend>
              <div className="flex flex-wrap gap-2">
                {Object.values(OmbudsmanQuestionType).map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={type === t}
                    onClick={() => setType(t)}
                    className={ui.chip(type === t)}
                  >
                    {typeLabel(t)}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-5">
              <label
                htmlFor="question-title"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Título
              </label>
              <input
                id="question-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Resuma o assunto em uma frase"
                className={`${field} min-h-11 py-0`}
              />
            </div>

            <div className="mt-5">
              <label
                htmlFor="question-content"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Mensagem
              </label>
              <textarea
                id="question-content"
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Conte com detalhes o que você quer informar ou perguntar"
                className={`${field} resize-y`}
              />
            </div>

            {formError && (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {formError}
              </p>
            )}
            {notice && (
              <p role="status" className="mt-4 text-sm text-green-800">
                {notice}
              </p>
            )}

            <div className="mt-5">
              <button
                type="submit"
                disabled={sending}
                className={ui.primaryBtn}
              >
                {sending ? "Enviando..." : "Enviar solicitação"}
              </button>
            </div>
          </form>

          <section aria-labelledby="my-questions">
            <h3
              id="my-questions"
              className="mb-3 text-xl font-bold text-green-950"
            >
              Minhas solicitações
            </h3>

            {loadError && (
              <div className="flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-white p-6">
                <p className="text-sm text-red-700">
                  Não foi possível carregar suas solicitações. {loadError}
                </p>
                <button
                  type="button"
                  onClick={retry}
                  className={ui.secondaryBtn}
                >
                  Tentar novamente
                </button>
              </div>
            )}

            {!loadError && loading && (
              <ul
                className={`${ui.panel} animate-pulse divide-y divide-slate-200 motion-reduce:animate-none`}
                role="status"
                aria-label="Carregando solicitações"
              >
                {[0, 1].map((i) => (
                  <li key={i} className="space-y-3 p-5">
                    <div className="h-4 w-32 rounded bg-slate-200" />
                    <div className="h-5 w-2/3 rounded bg-slate-200" />
                  </li>
                ))}
              </ul>
            )}

            {!loadError && !loading && sorted.length === 0 && (
              <div className={`${ui.panel} p-6`}>
                <p className="text-slate-600">
                  Você ainda não enviou nenhuma solicitação.
                </p>
              </div>
            )}

            {sorted.length > 0 && (
              <ul
                className={`${ui.panel} divide-y divide-slate-200 overflow-hidden`}
              >
                {sorted.map((q) => (
                  <li key={q.ombudsman_question_id}>
                    <Link
                      href={`/ouvidoria/${q.ombudsman_question_id}`}
                      className="group flex flex-col gap-2 p-5 transition-colors hover:bg-slate-50 focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-green-700 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-md px-2 py-0.5 text-xs font-semibold ${statusTone(q.status)}`}
                          >
                            {statusLabel(q.status)}
                          </span>
                          <span className="rounded-md border border-slate-300 px-2 py-0.5 text-xs font-medium text-slate-600">
                            {typeLabel(q.type)}
                          </span>
                        </div>
                        <p className="mt-2 line-clamp-2 text-lg font-bold leading-snug text-green-950 transition-colors group-hover:text-green-700">
                          {q.title}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm text-slate-500">
                        Enviada em {fmtDate(q.created_at)}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
