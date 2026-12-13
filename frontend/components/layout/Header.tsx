"use client";

import { usePathname, useRouter } from "next/navigation";

import { useState } from "react";
import { SlMenu } from "react-icons/sl";
import { MdClose } from "react-icons/md";

import AccountActions from "@/components/layout/header/AccountActions";
import Brand from "@/components/layout/header/Brand";
import MobileMenu from "@/components/layout/header/MobileMenu";
import NavLinks from "@/components/layout/header/NavLinks";

import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useEscapeKey } from "@/hooks/useEscapeKey";

import { logout } from "@/lib/api/endpoints/auth";
import { display } from "@/lib/fonts";
import { navLinksFor } from "@/lib/nav";
import { ui } from "@/lib/ui";

const MOBILE_MENU_ID = "menu-mobile";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  // userLoaded: só mostra "Entrar" depois da primeira resposta
  const { user, loaded: userLoaded, setUser } = useCurrentUser();

  // Esc fecha o menu do celular
  useEscapeKey(closeMenu, menuOpen);

  const pathname = usePathname();
  // o Header não é recriado na navegação: fecha o menu quando a rota muda
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMenuOpen(false);
  }

  const router = useRouter();
  const links = navLinksFor(user?.isAdmin === true);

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
      className={`${display.className} relative z-100 h-full border-b border-slate-300 bg-white`}
    >
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Brand />

        <div className="flex h-full items-center gap-1">
          {/* desktop: links + conta */}
          <NavLinks links={links} pathname={pathname} variant="desktop" />
          <AccountActions
            user={user}
            loaded={userLoaded}
            onLogout={exitAccount}
            variant="desktop"
          />

          {/* celular: só o botão de menu */}
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls={MOBILE_MENU_ID}
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenuOpen((v) => !v)}
            className={`inline-flex rounded-lg border border-slate-300 p-2 text-slate-700 ${ui.pressable} hover:bg-slate-100 active:bg-slate-200 lg:hidden ${ui.focus} ${
              menuOpen ? "bg-slate-100" : ""
            }`}
          >
            {menuOpen ? <MdClose size={20} /> : <SlMenu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <MobileMenu
          id={MOBILE_MENU_ID}
          links={links}
          pathname={pathname}
          user={user}
          userLoaded={userLoaded}
          onLogout={exitAccount}
          onClose={closeMenu}
        />
      )}
    </header>
  );
}
