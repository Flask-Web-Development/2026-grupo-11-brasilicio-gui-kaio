import Badge from "@/components/ui/Badge";
import InlineConfirm from "@/components/ui/InlineConfirm";

import { roleLabel, roleTone } from "@/lib/labels/user";
import { ui } from "@/lib/ui";
import { displayName, isStudent } from "@/lib/users";

import { UserRole, type User } from "@/types/user";

type UserItemProps = {
  user: User;
  pendingRole: UserRole | null; // troca de papel esperando confirmação
  busy: boolean;
  onAskRole: (role: UserRole) => void;
  onCancel: () => void;
  onConfirm: () => void;
};

// uma conta na lista: dados, papel e botões para trocar o papel
export default function UserItem({
  user,
  pendingRole,
  busy,
  onAskRole,
  onCancel,
  onConfirm,
}: UserItemProps) {
  const details = [user.course, user.campus].filter(Boolean).join(", ");
  const toAdmin = pendingRole === UserRole.ADMIN;

  return (
    <li className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
      <div className="min-w-0">
        <p className="truncate text-lg font-bold leading-snug text-green-950">
          {user.name ?? "(sem nome)"}
        </p>
        {user.email && (
          <p className="truncate text-sm text-slate-600">{user.email}</p>
        )}
        <p className="mt-1 text-sm text-slate-500">Matrícula {user.user_id}</p>
        {details && (
          <p className="truncate text-sm text-slate-500">{details}</p>
        )}
      </div>

      {pendingRole ? (
        <InlineConfirm
          className="lg:max-w-sm"
          title={
            toAdmin
              ? `Tornar ${displayName(user)} administrador?`
              : `Tornar ${displayName(user)} aluno?`
          }
          description={`${
            toAdmin
              ? "A pessoa passa a acessar este painel."
              : "A pessoa perde o acesso a este painel."
          } Vale a partir do próximo login.`}
          confirmLabel="Confirmar"
          busyLabel="Salvando..."
          busy={busy}
          danger={!toAdmin}
          onCancel={onCancel}
          onConfirm={onConfirm}
        />
      ) : (
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <Badge tone={roleTone(user.role)}>{roleLabel(user.role)}</Badge>

          {isStudent(user) && (
            <button
              type="button"
              onClick={() => onAskRole(UserRole.ADMIN)}
              className={ui.secondaryBtn}
            >
              Tornar administrador
            </button>
          )}

          {user.role === UserRole.ADMIN && (
            <button
              type="button"
              onClick={() => onAskRole(UserRole.STUDENT)}
              className={ui.dangerBtn}
            >
              Tornar aluno
            </button>
          )}
        </div>
      )}
    </li>
  );
}
