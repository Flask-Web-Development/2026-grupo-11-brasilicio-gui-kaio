import Link from "next/link";
import type { ReactNode } from "react";
import { Bricolage_Grotesque } from "next/font/google";

const display = Bricolage_Grotesque({ subsets: ["latin"] });

export type AdminSection =
  | "posts"
  | "trash"
  | "tags"
  | "ombudsman"
  | "users"
  | "images";

const NAV: { key: AdminSection; label: string; href: string }[] = [
  { key: "posts", label: "Posts", href: "/admin/dashboard" },
  { key: "trash", label: "Lixeira", href: "/admin/dashboard/trash" },
  { key: "tags", label: "Tags", href: "/admin/dashboard/tags" },
  { key: "ombudsman", label: "Ouvidoria", href: "/admin/dashboard/ouvidoria" },
  { key: "users", label: "Usuários", href: "/admin/dashboard/users" },
  {
    key: "images",
    label: "Galeria de imagens",
    href: "/admin/dashboard/images",
  },
];

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700";
const disabled = "disabled:cursor-not-allowed disabled:opacity-50";

// estilos compartilhados pelas telas do painel
export const ui = {
  focus,
  panel: "rounded-2xl border border-slate-300 bg-white",
  input: `min-h-11 w-full rounded-xl border border-slate-300 bg-white px-4 text-slate-700 placeholder:text-slate-400 ${focus}`,
  primaryBtn: `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-green-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-green-800 ${disabled} ${focus}`,
  secondaryBtn: `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-medium text-slate-700 transition-colors hover:border-green-700 hover:text-green-800 ${disabled} ${focus}`,
  dangerBtn: `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-300 px-4 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 ${disabled} ${focus}`,
  dangerSolidBtn: `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-red-600 ${disabled} ${focus}`,
  chip: (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${focus} ${
      active
        ? "border-green-900 bg-green-900 text-white"
        : "border-slate-300 bg-white text-slate-600 hover:border-green-700 hover:text-green-800"
    }`,
};

export default function AdminShell({
  active,
  title,
  description,
  actions,
  children,
}: {
  active: AdminSection;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className={`${display.className} min-h-[calc(100svh-5rem)] bg-slate-200 text-slate-700 md:min-h-[calc(100svh-4rem)]`}
    >
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8 lg:py-12">
        <nav
          aria-label="Seções do painel"
          className={`${ui.panel} p-2 lg:sticky lg:top-24 lg:self-start`}
        >
          <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {NAV.map((item) => (
              <li key={item.key} className="shrink-0">
                <Link
                  href={item.href}
                  aria-current={item.key === active ? "page" : undefined}
                  className={`block whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-green-700 ${
                    item.key === active
                      ? "bg-green-950 text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <main className="min-w-0">
          <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-green-950">
                {title}
              </h1>
              {description && (
                <p className="mt-1 text-slate-600">{description}</p>
              )}
            </div>
            {actions}
          </header>

          {children}
        </main>
      </div>
    </div>
  );
}
