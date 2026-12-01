"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import AdminShell, { ui } from "@/components/admin/AdminShell";
import {
  statusLabel,
  statusTone,
  typeLabel,
} from "@/components/ombudsman/labels";
import { getQuestions } from "@/lib/api/endpoints/ombudsman";
import { getUsers } from "@/lib/api/endpoints/users";
import {
  OmbudsmanQuestionStatus,
  type OmbudsmanQuestion,
} from "@/types/ombudsman";
import type { User } from "@/types/user";

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : "Erro desconhecido";

const fmtDateTime = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      })
    : "-";

const time = (iso: string | null | undefined) => (iso ? Date.parse(iso) : 0);

const nameMap = (users: User[]) => {
  const map: Record<string, string> = {};
  for (const u of users) if (u.name) map[String(u.user_id)] = u.name;
  return map;
};

export default function OuvidoriaPage() {
  const [questions, setQuestions] = useState<OmbudsmanQuestion[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    // os nomes são opcionais: se getUsers falhar, a lista segue só com a matrícula
    Promise.all([getQuestions(), getUsers().catch((): User[] => [])])
      .then(([data, users]) => {
        if (cancelled) return;
        setQuestions(data);
        setNames(nameMap(users));
      })
      .catch((e) => {
        if (!cancelled) setError(errorMessage(e));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  function retry() {
    setError("");
    setLoading(true);
    setAttempt((n) => n + 1);
  }

  const visible = (
    filter ? questions.filter((q) => q.status === filter) : questions
  )
    .slice()
    .sort((a, b) => time(b.created_at) - time(a.created_at));

  return (
    <AdminShell
      active="ombudsman"
      title="Ouvidoria"
      description="Todas as solicitações, inclusive as que o aluno ocultou da própria lista."
    >
      {questions.length > 0 && (
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filtrar por status"
        >
          <button
            type="button"
            aria-pressed={filter === ""}
            onClick={() => setFilter("")}
            className={ui.chip(filter === "")}
          >
            Todas ({questions.length})
          </button>
          {Object.values(OmbudsmanQuestionStatus).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={filter === s}
              onClick={() => setFilter(s)}
              className={ui.chip(filter === s)}
            >
              {statusLabel(s)} ({questions.filter((q) => q.status === s).length})
            </button>
          ))}
        </div>
      )}

      <div className="mt-4">
        {error && (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-white p-6">
            <p className="text-sm text-red-700">
              Não foi possível carregar as solicitações. {error}
            </p>
            <button type="button" onClick={retry} className={ui.secondaryBtn}>
              Tentar novamente
            </button>
          </div>
        )}

        {!error && loading && (
          <ul
            className={`${ui.panel} animate-pulse divide-y divide-slate-200 motion-reduce:animate-none`}
            role="status"
            aria-label="Carregando solicitações"
          >
            {[0, 1, 2].map((i) => (
              <li key={i} className="space-y-3 p-5">
                <div className="h-4 w-32 rounded bg-slate-200" />
                <div className="h-5 w-2/3 rounded bg-slate-200" />
              </li>
            ))}
          </ul>
        )}

        {!error && !loading && visible.length === 0 && (
          <div className={`${ui.panel} p-8 text-center`}>
            <p className="text-lg font-bold text-green-950">
              Nenhuma solicitação
            </p>
            <p className="mt-1 text-slate-600">
              {filter
                ? "Não há solicitações com esse status."
                : "Quando alguém enviar uma solicitação, ela aparece aqui."}
            </p>
          </div>
        )}

        {visible.length > 0 && (
          <ul className={`${ui.panel} divide-y divide-slate-200 overflow-hidden`}>
            {visible.map((q) => {
              const name = names[String(q.user_id)];
              return (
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
                        {q.deleted_at && (
                          <span className="rounded-md bg-slate-700 px-2 py-0.5 text-xs font-semibold text-white">
                            Oculta pelo aluno
                          </span>
                        )}
                      </div>

                      <p className="mt-2 line-clamp-2 text-lg font-bold leading-snug text-green-950 transition-colors group-hover:text-green-700">
                        {q.title}
                      </p>
                      <p className="mt-1 truncate text-sm text-slate-500">
                        {name
                          ? `${name}, matrícula ${q.user_id}`
                          : `Matrícula ${q.user_id}`}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm text-slate-500">
                      {fmtDateTime(q.created_at)}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </AdminShell>
  );
}