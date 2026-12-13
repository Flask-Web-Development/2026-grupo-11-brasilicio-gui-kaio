import { UserRole, type User } from "@/types/user";

// filtro de papel da lista de usuários
export type RoleFilter = "all" | "students" | "admins";

export const isStudent = (user: User) => user.role === UserRole.STUDENT;

// nome para as mensagens da tela; sem nome cadastrado, usa a matrícula
export const displayName = (user: User) =>
  user.name ?? `matrícula ${user.user_id}`;

// busca (nome, matrícula, e-mail ou curso) + filtro de papel;
// administradores primeiro, depois ordem alfabética
export function filterUsers(users: User[], query: string, role: RoleFilter) {
  const normalized = query.trim().toLowerCase();
  return users
    .filter(
      (u) =>
        (role === "all" ||
          (role === "students" ? isStudent(u) : !isStudent(u))) &&
        (!normalized ||
          (u.name ?? "").toLowerCase().includes(normalized) ||
          String(u.user_id).toLowerCase().includes(normalized) ||
          (u.email ?? "").toLowerCase().includes(normalized) ||
          (u.course ?? "").toLowerCase().includes(normalized)),
    )
    .sort(
      (a, b) =>
        Number(!isStudent(b)) - Number(!isStudent(a)) ||
        (a.name ?? "zzz").localeCompare(b.name ?? "zzz", "pt-BR"),
    );
}
