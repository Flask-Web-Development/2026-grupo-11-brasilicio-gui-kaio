"use client";

import { useState } from "react";

import AdminShell from "@/components/admin/AdminShell";
import Alert from "@/components/ui/Alert";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import ListSkeleton from "@/components/ui/ListSkeleton";

import { useAsyncData } from "@/hooks/useAsyncData";

import { getUsers, updateUserRole } from "@/lib/api/endpoints/users";
import { errorMessage } from "@/lib/errors";
import { roleLabel } from "@/lib/labels/user";
import { ui } from "@/lib/ui";
import {
  displayName,
  filterUsers,
  isStudent,
  type RoleFilter,
} from "@/lib/users";

import type { User, UserRole } from "@/types/user";

import UserFilters from "./_components/UserFilters";
import UserItem from "./_components/UserItem";

const PAGE_SIZE = 30;

// contas cadastradas: busca, filtro e troca de papel (aluno/administrador)
export default function UsersPage() {
  const {
    data,
    loading,
    error: loadError,
    retry,
    reload,
  } = useAsyncData(getUsers, "users:all");
  const users = data ?? [];

  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [limit, setLimit] = useState(PAGE_SIZE);

  // troca de papel esperando confirmação
  const [pending, setPending] = useState<{ user: User; role: UserRole } | null>(
    null,
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  // nova busca ou filtro volta a mostrar só a primeira "página"
  function changeQuery(value: string) {
    setQuery(value);
    setLimit(PAGE_SIZE);
  }

  function changeRoleFilter(value: RoleFilter) {
    setRoleFilter(value);
    setLimit(PAGE_SIZE);
  }

  function clearFilters() {
    setQuery("");
    setRoleFilter("all");
  }

  function askRole(user: User, role: UserRole) {
    setNotice("");
    setActionError("");
    setPending({ user, role });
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
      await reload();
    } catch (e) {
      setPending(null);
      setActionError(errorMessage(e));
    } finally {
      setBusyId(null);
    }
  }

  const filtered = filterUsers(users, query, roleFilter);
  const shown = filtered.slice(0, limit);
  const adminsCount = users.filter((u) => !isStudent(u)).length;

  return (
    <AdminShell
      active="users"
      title="Usuários"
      description="Contas cadastradas e seus papéis. Administradores acessam este painel."
    >
      {users.length > 0 && (
        <UserFilters
          query={query}
          onQueryChange={changeQuery}
          role={roleFilter}
          onRoleChange={changeRoleFilter}
          counts={{
            all: users.length,
            students: users.length - adminsCount,
            admins: adminsCount,
          }}
          shown={filtered.length}
          total={users.length}
        />
      )}

      {notice && (
        <Alert tone="success" className="mt-4">
          {notice}
        </Alert>
      )}

      {actionError && <Alert className="mt-4">{actionError}</Alert>}

      <div className="mt-4">
        {loadError && (
          <ErrorState
            title="Não foi possível carregar os usuários."
            message={loadError}
            onRetry={retry}
          />
        )}

        {!loadError && loading && (
          <ListSkeleton
            label="Carregando usuários"
            rows={4}
            lines={["h-5 w-1/3", "h-4 w-1/2"]}
          />
        )}

        {!loadError && !loading && users.length === 0 && (
          <EmptyState
            title="Nenhum usuário cadastrado"
            description="As contas aparecem aqui depois do primeiro login."
          />
        )}

        {users.length > 0 && filtered.length === 0 && (
          <EmptyState
            description="Nenhum usuário encontrado com esses filtros."
            action={{ label: "Limpar filtros", onClick: clearFilters }}
          />
        )}

        {shown.length > 0 && (
          <ul
            className={`${ui.panel} divide-y divide-slate-200 overflow-hidden`}
          >
            {shown.map((u) => (
              <UserItem
                key={u.user_id}
                user={u}
                pendingRole={
                  pending && pending.user.user_id === u.user_id
                    ? pending.role
                    : null
                }
                busy={busyId === String(u.user_id)}
                onAskRole={(role) => askRole(u, role)}
                onCancel={() => setPending(null)}
                onConfirm={confirmRole}
              />
            ))}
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
