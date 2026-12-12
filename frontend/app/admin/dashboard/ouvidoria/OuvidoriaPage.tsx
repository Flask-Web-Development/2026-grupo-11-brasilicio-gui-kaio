"use client";

import { useState } from "react";
import Link from "next/link";

import AdminShell from "@/components/admin/AdminShell";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import ListSkeleton from "@/components/ui/ListSkeleton";
import Badge from "@/components/ui/Badge";
import ChipGroup from "@/components/ui/ChipGroup";

import { useAsyncData } from "@/hooks/useAsyncData";

import { getQuestions } from "@/lib/api/endpoints/ombudsman";
import { getUsers } from "@/lib/api/endpoints/users";
import { statusLabel, statusTone, typeLabel } from "@/lib/labels/ombudsman";
import { formatDateTime, toTimestamp } from "@/lib/format";
import { ui } from "@/lib/ui";

import { OmbudsmanQuestionStatus } from "@/types/ombudsman";
import type { User } from "@/types/user";

const nameMap = (users: User[]) => {
  const map: Record<string, string> = {};
  for (const u of users) if (u.name) map[String(u.user_id)] = u.name;
  return map;
};

// os nomes são opcionais: se getUsers falhar, a lista segue só com a matrícula
const fetchOmbudsman = () =>
  Promise.all([getQuestions(), getUsers().catch((): User[] => [])]).then(
    ([questions, users]) => ({ questions, names: nameMap(users) }),
  );

export default function OuvidoriaPage() {
  const { data, loading, error, retry } = useAsyncData(fetchOmbudsman);
  const questions = data?.questions ?? [];
  const names = data?.names ?? {};
  const [filter, setFilter] = useState("");

  const visible = (
    filter ? questions.filter((q) => q.status === filter) : questions
  )
    .slice()
    .sort((a, b) => toTimestamp(b.created_at) - toTimestamp(a.created_at));

  return (
    <AdminShell
      active="ombudsman"
      title="Ouvidoria"
      description="Todas as solicitações, inclusive as que o aluno ocultou da própria lista."
    >
      {questions.length > 0 && (
        <ChipGroup
          options={[
            { value: "", label: `Todas (${questions.length})` },
            ...Object.values(OmbudsmanQuestionStatus).map((s) => ({
              value: s,
              label: `${statusLabel(s)} (${questions.filter((q) => q.status === s).length})`,
            })),
          ]}
          value={filter}
          onChange={setFilter}
          label="Filtrar por status"
        />
      )}

      <div className="mt-4">
        {error && (
          <ErrorState
            title="Não foi possível carregar as solicitações."
            message={error}
            onRetry={retry}
          />
        )}

        {!error && loading && (
          <ListSkeleton
            label="Carregando solicitações"
            lines={["h-4 w-32", "h-5 w-2/3"]}
          />
        )}

        {!error && !loading && visible.length === 0 && (
          <EmptyState
            title="Nenhuma solicitação"
            description={
              filter
                ? "Não há solicitações com esse status."
                : "Quando alguém enviar uma solicitação, ela aparece aqui."
            }
          />
        )}

        {visible.length > 0 && (
          <ul
            className={`${ui.panel} divide-y divide-slate-200 overflow-hidden`}
          >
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
                        <Badge tone={statusTone(q.status)}>
                          {statusLabel(q.status)}
                        </Badge>
                        <Badge
                          tone="border-slate-300 text-slate-600"
                          outline={true}
                        >
                          {typeLabel(q.type)}
                        </Badge>
                        {q.deleted_at && (
                          <Badge tone={ui.tone.dark}>Oculta pelo aluno</Badge>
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
                      {formatDateTime(q.created_at) ?? "-"}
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
