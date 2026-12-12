"use client";

import { useCallback, useEffect, useState } from "react";
import { BiSearch } from "react-icons/bi";

import AdminShell from "@/components/admin/AdminShell";

import { getUsers, updateUserRole } from "@/lib/api/endpoints/users";
import { errorMessage } from "@/lib/errors";
import { ui } from "@/lib/ui";

import { UserRole, type User } from "@/types/user";

const PAGE_SIZE = 30;

type RoleFilter = "all" | "students" | "admins";

const prettify = (value: string) => {
  const text = value.replace(/_/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const isStudent = (u: User) => u.role === UserRole.STUDENT;

const roleLabel = (role: UserRole) =>
  role === UserRole.STUDENT
    ? "Aluno"
    : role === UserRole.ADMIN
      ? "Administrador"
      : prettify(String(role));

const roleBadge = (role: UserRole) =>
  role === UserRole.STUDENT
    ? "bg-slate-100 text-slate-600"
    : role === UserRole.ADMIN
      ? "bg-green-100 text-green-800"
      : "bg-green-950 text-white";

const displayName = (u: User) => u.name ?? `matrícula ${u.user_id}`;

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const [pending, setPending] = useState<{ user: User; role: UserRole } | null>(
    null,
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      setUsers(await getUsers());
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

  async function confirmRole() {
    if (!pending) return;
    const { user, role } = pending;
    setActionError("");
    setNotice("");
    setBusyId(String(user.user_id));
    try {
      await updateUserRole(user.user_id, { role });
      setPending(null);
      setNotice(
        `${displayName(user)} agora é ${roleLabel(role).toLowerCase()}. O novo papel vale a partir do próximo login dessa pessoa.`,
      );
      await load();
    } catch (e) {
      setPending(null);
      setActionError(errorMessage(e));
    } finally {
      setBusyId(null);
    }
  }

  const normalized = query.trim().toLowerCase();

  const filtered = users
    .filter(
      (u) =>
        (roleFilter === "all" ||
          (roleFilter === "students" ? isStudent(u) : !isStudent(u))) &&
        (!normalized ||
          (u.name ?? "").toLowerCase().includes(normalized) ||
          String(u.user_id).toLowerCase().includes(normalized) ||
          (u.email ?? "").toLowerCase().includes(normalized) ||
          (u.course ?? "").toLowerCase().includes(normalized)),
    )
    // administradores primeiro, depois ordem alfabética
    .sort(
      (a, b) =>
        Number(!isStudent(b)) - Number(!isStudent(a)) ||
        (a.name ?? "zzz").localeCompare(b.name ?? "zzz", "pt-BR"),
    );

  const shown = filtered.slice(0, limit);

  const adminsCount = users.filter((u) => !isStudent(u)).length;
  const filters: { value: RoleFilter; label: string; count: number }[] = [
    { value: "all", label: "Todos", count: users.length },
    { value: "students", label: "Alunos", count: users.length - adminsCount },
    { value: "admins", label: "Administradores", count: adminsCount },
  ];

  return (
    <AdminShell
      active="users"
      title="Usuários"
      description="Contas cadastradas e seus papéis. Administradores acessam este painel."
    >
      {users.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="relative">
            <BiSearch
              size={20}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(PAGE_SIZE);
              }}
              placeholder="Buscar por nome, matrícula, e-mail ou curso"
              aria-label="Buscar usuários"
              className={`${ui.input} pl-10`}
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filtrar por papel"
          >
            {filters.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={roleFilter === f.value}
                onClick={() => {
                  setRoleFilter(f.value);
                  setLimit(PAGE_SIZE);
                }}
                className={ui.chip(roleFilter === f.value)}
              >
                {f.label} ({f.count})
              </button>
            ))}
            <span className="ml-auto text-sm text-slate-500" aria-live="polite">
              {filtered.length} de {users.length}
            </span>
          </div>
        </div>
      )}

      {notice && (
        <p
          role="status"
          className="mt-4 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          {notice}
        </p>
      )}

      {actionError && (
        <p
          role="alert"
          className="mt-4 rounded-2xl border border-red-200 bg-white p-4 text-sm text-red-700"
        >
          {actionError}
        </p>
      )}

      <div className="mt-4">
        {loadError && (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-white p-6">
            <p className="text-sm text-red-700">
              Não foi possível carregar os usuários. {loadError}
            </p>
            <button type="button" onClick={retry} className={ui.secondaryBtn}>
              Tentar novamente
            </button>
          </div>
        )}

        {!loadError && loading && (
          <ul
            className={`${ui.panel} animate-pulse divide-y divide-slate-200 motion-reduce:animate-none`}
            role="status"
            aria-label="Carregando usuários"
          >
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="space-y-3 p-5">
                <div className="h-5 w-1/3 rounded bg-slate-200" />
                <div className="h-4 w-1/2 rounded bg-slate-200" />
              </li>
            ))}
          </ul>
        )}

        {!loadError && !loading && users.length === 0 && (
          <div className={`${ui.panel} p-8 text-center`}>
            <p className="text-lg font-bold text-green-950">
              Nenhum usuário cadastrado
            </p>
            <p className="mt-1 text-slate-600">
              As contas aparecem aqui depois do primeiro login.
            </p>
          </div>
        )}

        {users.length > 0 && filtered.length === 0 && (
          <div
            className={`${ui.panel} flex flex-col items-center gap-3 p-8 text-center`}
          >
            <p className="text-slate-600">
              Nenhum usuário encontrado com esses filtros.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setRoleFilter("all");
              }}
              className={ui.secondaryBtn}
            >
              Limpar filtros
            </button>
          </div>
        )}

        {shown.length > 0 && (
          <ul
            className={`${ui.panel} divide-y divide-slate-200 overflow-hidden`}
          >
            {shown.map((u) => {
              const details = [u.course, u.campus].filter(Boolean).join(", ");
              const busy = busyId === String(u.user_id);
              const isPending = pending?.user.user_id === u.user_id;

              return (
                <li
                  key={u.user_id}
                  className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6"
                >
                  <div className="min-w-0">
                    <p className="truncate text-lg font-bold leading-snug text-green-950">
                      {u.name ?? "(sem nome)"}
                    </p>
                    {u.email && (
                      <p className="truncate text-sm text-slate-600">
                        {u.email}
                      </p>
                    )}
                    <p className="mt-1 text-sm text-slate-500">
                      Matrícula {u.user_id}
                    </p>
                    {details && (
                      <p className="truncate text-sm text-slate-500">
                        {details}
                      </p>
                    )}
                  </div>

                  {isPending && pending ? (
                    <div className="flex flex-col gap-3 lg:max-w-sm">
                      <div>
                        <p className="font-semibold text-green-950">
                          {pending.role === UserRole.ADMIN
                            ? `Tornar ${displayName(u)} administrador?`
                            : `Tornar ${displayName(u)} aluno?`}
                        </p>
                        <p className="text-sm text-slate-600">
                          {pending.role === UserRole.ADMIN
                            ? "A pessoa passa a acessar este painel."
                            : "A pessoa perde o acesso a este painel."}{" "}
                          Vale a partir do próximo login.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setPending(null)}
                          className={ui.secondaryBtn}
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={confirmRole}
                          className={
                            pending.role === UserRole.ADMIN
                              ? ui.primaryBtn
                              : ui.dangerSolidBtn
                          }
                        >
                          {busy ? "Salvando..." : "Confirmar"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex shrink-0 flex-wrap items-center gap-3">
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-semibold ${roleBadge(u.role)}`}
                      >
                        {roleLabel(u.role)}
                      </span>

                      {isStudent(u) && (
                        <button
                          type="button"
                          onClick={() => {
                            setNotice("");
                            setActionError("");
                            setPending({ user: u, role: UserRole.ADMIN });
                          }}
                          className={ui.secondaryBtn}
                        >
                          Tornar administrador
                        </button>
                      )}

                      {u.role === UserRole.ADMIN && (
                        <button
                          type="button"
                          onClick={() => {
                            setNotice("");
                            setActionError("");
                            setPending({ user: u, role: UserRole.STUDENT });
                          }}
                          className={ui.dangerBtn}
                        >
                          Tornar aluno
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {filtered.length > shown.length && (
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => setLimit((n) => n + PAGE_SIZE)}
              className={ui.secondaryBtn}
            >
              Mostrar mais ({filtered.length - shown.length} restantes)
            </button>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
