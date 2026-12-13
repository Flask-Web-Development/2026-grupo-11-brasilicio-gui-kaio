import Link from "next/link";
import { FaUserCircle } from "react-icons/fa";

import type { CurrentUser } from "@/lib/api/endpoints/auth";
import { ui } from "@/lib/ui";

const styles = {
  desktop: {
    wrapper: "ml-3 hidden items-center gap-3 lg:flex",
    name: "rounded-full bg-slate-100 px-2 py-2 text-sm text-slate-600",
    logout: "rounded-full border border-slate-300 px-4 py-2",
    login:
      "ml-3 hidden items-center gap-2 rounded-full bg-green-700 px-4 py-2 lg:inline-flex",
  },
  mobile: {
    wrapper: "flex flex-col gap-2",
    name: "px-3 text-sm text-slate-600",
    logout: "rounded-full border border-slate-300 py-3",
    login:
      "flex items-center justify-center gap-2 rounded-full bg-green-700 py-3",
  },
};

type AccountActionsProps = {
  user: CurrentUser | null;
  loaded: boolean; // antes da 1ª resposta não mostra nada (evita piscar "Entrar")
  onLogout: () => void;
  variant: keyof typeof styles;
  onNavigate?: () => void; // no celular: fecha o menu ao clicar em "Entrar"
};

// nome + "Sair" para quem está logado; "Entrar" para quem não está
export default function AccountActions({
  user,
  loaded,
  onLogout,
  variant,
  onNavigate,
}: AccountActionsProps) {
  const s = styles[variant];

  if (user) {
    const displayName = user.name ?? user.username ?? "Conta";
    return (
      <div className={s.wrapper}>
        <span className={s.name}>{displayName}</span>
        <button
          type="button"
          onClick={onLogout}
          className={`${s.logout} text-sm font-semibold text-slate-700 ${ui.pressable} hover:bg-slate-100 active:bg-slate-200 ${ui.focus}`}
        >
          Sair
        </button>
      </div>
    );
  }

  if (!loaded) return null;

  return (
    <Link
      href="/auth"
      onClick={onNavigate}
      className={`${s.login} text-sm font-semibold text-white ${ui.pressable} hover:bg-green-800 active:bg-green-900 ${ui.focus}`}
    >
      <FaUserCircle className="size-5" aria-hidden />
      Entrar
    </Link>
  );
}
