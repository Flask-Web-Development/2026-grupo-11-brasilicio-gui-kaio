import ChipGroup from "@/components/ui/ChipGroup";
import SearchInput from "@/components/ui/SearchInput";

import type { RoleFilter } from "@/lib/users";

const ROLE_OPTIONS: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "students", label: "Alunos" },
  { value: "admins", label: "Administradores" },
];

type UserFiltersProps = {
  query: string;
  onQueryChange: (query: string) => void;
  role: RoleFilter;
  onRoleChange: (role: RoleFilter) => void;
  counts: Record<RoleFilter, number>; // quantas contas em cada filtro
  shown: number;
  total: number;
};

// busca e filtro de papel da lista de usuários
export default function UserFilters({
  query,
  onQueryChange,
  role,
  onRoleChange,
  counts,
  shown,
  total,
}: UserFiltersProps) {
  return (
    <div className="flex flex-col gap-3">
      <SearchInput
        value={query}
        onChange={onQueryChange}
        placeholder="Buscar por nome, matrícula, e-mail ou curso"
        label="Buscar usuários"
      />

      <ChipGroup
        options={ROLE_OPTIONS.map((option) => ({
          value: option.value,
          label: `${option.label} (${counts[option.value]})`,
        }))}
        value={role}
        onChange={onRoleChange}
        label="Filtrar por papel"
      >
        <span className="ml-auto text-sm text-slate-500" aria-live="polite">
          {shown} de {total}
        </span>
      </ChipGroup>
    </div>
  );
}
