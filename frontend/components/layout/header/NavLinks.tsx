import Link from "next/link";

import { isActive, type NavLink } from "@/lib/nav";
import { ui } from "@/lib/ui";

const styles = {
  desktop: {
    nav: "hidden h-full items-center lg:flex",
    link: "relative flex h-full items-center px-3 text-sm font-semibold transition-colors",
    active:
      "text-green-900 after:absolute after:inset-x-3 after:bottom-0 after:h-0.75 after:rounded-t-full after:bg-green-700",
    idle: "text-slate-600 hover:text-green-900",
  },
  mobile: {
    nav: "flex flex-col",
    link: "rounded-lg px-3 py-3 text-base font-semibold",
    active: "bg-green-50 text-green-900",
    idle: "text-slate-600 hover:bg-slate-100 hover:text-green-900",
  },
};

type NavLinksProps = {
  links: NavLink[];
  pathname: string;
  variant: keyof typeof styles;
  onNavigate?: () => void;
};

export default function NavLinks({
  links,
  pathname,
  variant,
  onNavigate,
}: NavLinksProps) {
  const s = styles[variant];
  return (
    <nav aria-label="Principal" className={s.nav}>
      {links.map((link) => {
        const active = isActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`${s.link} ${ui.focus} ${active ? s.active : s.idle}`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
