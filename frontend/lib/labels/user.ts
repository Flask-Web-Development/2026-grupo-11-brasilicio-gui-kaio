import { humanize } from "@/lib/format";
import { UserRole } from "@/types/user";

export const roleLabel = (role: UserRole) =>
  role === UserRole.STUDENT
    ? "Aluno"
    : role === UserRole.ADMIN
      ? "Administrador"
      : humanize(String(role));

// cores do badge de papel (mesmo padrão do statusTone da Ouvidoria)
export const roleTone = (role: UserRole) =>
  role === UserRole.STUDENT
    ? "bg-slate-100 text-slate-600"
    : role === UserRole.ADMIN
      ? "bg-green-100 text-green-800"
      : "bg-green-950 text-white";
