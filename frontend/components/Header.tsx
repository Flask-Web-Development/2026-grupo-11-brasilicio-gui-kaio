"use client";

import { useState, useEffect } from "react";
import { FaUserCircle } from "react-icons/fa";
import { SlMenu } from "react-icons/sl";
import { MdClose } from "react-icons/md";

import { usePathname, useRouter } from "next/navigation";
import { Bricolage_Grotesque } from "next/font/google";
import Link from "next/link";

import {
  getCurrentUser,
  logout,
  type CurrentUser,
} from "@/lib/api/endpoints/auth";

const display = Bricolage_Grotesque({ subsets: ["latin"] });

const NAV_LINKS = [
  { label: "Início", href: "/" },
  { label: "Posts", href: "/blog" },
  { label: "Ouvidoria", href: "/ouvidoria" },
];

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700";

function isActive(pathname: string, href: string) {
  if (href === "#") return false;
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  // só mostra "Entrar" depois da 1ª resposta de getCurrentUser (evita o piscar)
  const [userLoaded, setUserLoaded] = useState(false);

  // consulta quem está logado a cada troca de página (ex.: logo após o login)
  useEffect(() => {
    let cancelled = false;
    getCurrentUser()
      .then((current) => {
        if (!cancelled) setUser(current);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setUserLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const displayName = user?.name ?? user?.username ?? "Conta";

  const exitAccount = async () => {
    try {
      await logout();
      setUser(null);
      setMenuOpen(false);
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Erro ao sair da conta:", error);
    }
  };

  return (
    <header
      className={`${display.className} relative h-full border-b border-slate-300 bg-white`}
    >
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <a
            href="https://portal.ifrn.edu.br"
            aria-label="Portal do IFRN"
            className={`shrink-0 rounded-lg ${focus}`}
          >
            <img
              src="https://ead.ifrn.edu.br/portal/wp-content/uploads/2023/02/ifrn-logo.png"
              alt="Logo do Instituto Federal do Rio Grande do Norte"
              className="size-10 sm:size-11"
            />
          </a>

          <span className="h-8 w-px bg-slate-300" aria-hidden />

          <Link
            href="/"
            className={`flex flex-col gap-1 rounded-md leading-none ${focus}`}
          >
            <span className="text-xl font-extrabold tracking-tight text-green-950 sm:text-2xl">
              Portal de Apoio Estudantil IF-PAR
            </span>
            <span className="text-xs text-slate-500">
              IFRN campus Parnamirim
            </span>
          </Link>
        </div>

        <div className="flex h-full items-center gap-1">
          {/* Desktop: links + Entrar */}
          <nav
            aria-label="Principal"
            className="hidden h-full items-center md:flex"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex h-full items-center px-3 text-sm font-semibold transition-colors ${focus} ${
                    active
                      ? "text-green-900 after:absolute after:inset-x-3 after:bottom-0 after:h-0.75 after:rounded-t-full after:bg-green-700"
                      : "text-slate-600 hover:text-green-900"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {user ? (
            <div className="ml-3 hidden items-center gap-3 md:flex">
              {user.isAdmin && (
                <Link
                  href="/admin/dashboard"
                  className={`text-sm font-semibold text-slate-600 hover:text-green-900 ${focus}`}
                >
                  Painel
                </Link>
              )}
              <span className="text-sm text-slate-600">{displayName}</span>
              <button
                type="button"
                onClick={exitAccount}
                className={`rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 ${focus}`}
              >
                Sair
              </button>
            </div>
          ) : userLoaded ? (
            <Link
              href="/auth"
              className={`ml-3 hidden items-center gap-2 rounded-full bg-green-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-800 md:inline-flex ${focus}`}
            >
              <FaUserCircle className="size-5" aria-hidden />
              Entrar
            </Link>
          ) : null}

          {/* Celular: só o botão de menu */}
          <button
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenuOpen((v) => !v)}
            className={`inline-flex rounded-lg border border-slate-300 p-2 text-slate-700 transition-colors hover:bg-slate-100 md:hidden ${focus} ${
              menuOpen ? "bg-slate-100" : ""
            }`}
          >
            {menuOpen ? <MdClose size={20} /> : <SlMenu size={20} />}
          </button>
        </div>
      </div>

      {/* Menu mobile: links + Entrar */}
      {menuOpen && (
        <div className="absolute inset-x-0 top-full border-b border-slate-300 bg-white px-4 pb-4 pt-2 md:hidden">
          <nav aria-label="Principal" className="flex flex-col">
            {NAV_LINKS.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-3 py-3 text-base font-semibold ${focus} ${
                    active
                      ? "bg-green-50 text-green-900"
                      : "text-slate-600 hover:bg-slate-100 hover:text-green-900"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 border-t border-slate-200 pt-3">
            {user ? (
              <div className="flex flex-col gap-2">
                <span className="px-3 text-sm text-slate-600">
                  {displayName}
                </span>
                {user.isAdmin && (
                  <Link
                    href="/admin/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className={`rounded-lg px-3 py-3 text-base font-semibold text-slate-600 hover:bg-slate-100 hover:text-green-900 ${focus}`}
                  >
                    Painel
                  </Link>
                )}
                <button
                  type="button"
                  onClick={exitAccount}
                  className={`rounded-full border border-slate-300 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 ${focus}`}
                >
                  Sair
                </button>
              </div>
            ) : userLoaded ? (
              <Link
                href="/auth"
                onClick={() => setMenuOpen(false)}
                className={`flex items-center justify-center gap-2 rounded-full bg-green-700 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-800 ${focus}`}
              >
                <FaUserCircle className="size-5" aria-hidden />
                Entrar
              </Link>
            ) : null}
          </div>
        </div>
      )}
    </header>
  );
}
