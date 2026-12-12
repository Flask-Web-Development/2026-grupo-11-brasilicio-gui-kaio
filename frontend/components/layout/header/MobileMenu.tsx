import AccountActions from "./AccountActions";
import NavLinks from "./NavLinks";

import type { CurrentUser } from "@/lib/api/endpoints/auth";
import type { NavLink } from "@/lib/nav";

type MobileMenuProps = {
  id: string; // o mesmo do aria-controls do botão de menu
  links: NavLink[];
  pathname: string;
  user: CurrentUser | null;
  userLoaded: boolean;
  onLogout: () => void;
  onClose: () => void;
};

export default function MobileMenu({
  id,
  links,
  pathname,
  user,
  userLoaded,
  onLogout,
  onClose,
}: MobileMenuProps) {
  return (
    <div
      id={id}
      className="absolute inset-x-0 top-full border-b border-slate-300 bg-white px-4 pb-4 pt-2 lg:hidden"
    >
      <NavLinks
        links={links}
        pathname={pathname}
        variant="mobile"
        onNavigate={onClose}
      />
      <div className="mt-3 border-t border-slate-200 pt-3">
        <AccountActions
          user={user}
          loaded={userLoaded}
          onLogout={onLogout}
          variant="mobile"
          onNavigate={onClose}
        />
      </div>
    </div>
  );
}
