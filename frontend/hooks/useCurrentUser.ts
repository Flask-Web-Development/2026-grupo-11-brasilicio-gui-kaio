import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { getCurrentUser, type CurrentUser } from "@/lib/api/endpoints/auth";

// Quem está logado. Consulta de novo a cada troca de página
export function useCurrentUser() {
  const pathname = usePathname();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((current) => {
        if (active) setUser(current);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  return { user, loaded, setUser };
}
