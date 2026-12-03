import { NextResponse, type NextRequest } from "next/server";
import { decode, sessionCookieName } from "@/lib/auth/session";

// Guarda de rotas (Next 16: arquivo proxy.ts, antigo middleware).
// - /ouvidoria/**         -> exige sessão; senão vai para /auth
// - /admin/dashboard/**   -> exige sessão de administrador; senão vai para /auth
// A autorização real continua sendo do backend; isto só evita telas quebradas.
export function proxy(request: NextRequest) {
  const cookie = request.cookies.get(sessionCookieName)?.value;
  const session = cookie ? decode(cookie) : null;

  const isAdminArea = request.nextUrl.pathname.startsWith("/admin/dashboard");
  const allowed = isAdminArea ? session?.isAdmin === true : session !== null;

  if (!allowed) {
    return NextResponse.redirect(new URL("/auth", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/ouvidoria/:path*", "/admin/dashboard/:path*"],
};
