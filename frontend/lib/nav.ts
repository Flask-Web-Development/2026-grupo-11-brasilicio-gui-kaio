export type NavLink = { label: string; href: string };

const PUBLIC_LINKS: NavLink[] = [
  { label: "Início", href: "/" },
  { label: "Posts", href: "/blog" },
  { label: "Ouvidoria", href: "/ouvidoria" },
];

// admins também veem o atalho para o painel
export const navLinksFor = (isAdmin: boolean): NavLink[] =>
  isAdmin
    ? [...PUBLIC_LINKS, { label: "Painel", href: "/admin/dashboard" }]
    : PUBLIC_LINKS;

// link da página atual (o "/" só fica ativo na própria página inicial)
export function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}
