import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createSession } from "@/lib/auth/session";
import { exchangeCode, loadProfile } from "@/lib/auth/suap";

import { fetchBackend } from "@/lib/server/backend";

const STATE_COOKIE = "suap_oauth_state";

function stringValue(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

// Em vez de mostrar um JSON cru, volta para a tela de login com um aviso.
// O motivo técnico fica só no log do servidor.
function errorResponse(request: Request, message: string, status = 400) {
  console.error("[SUAP OAuth] login failed", { message, status });
  return NextResponse.redirect(new URL("/auth?erro=suap", request.url));
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.has("error")) {
    return errorResponse(request, "SUAP authorization was not completed");
  }

  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state");
  const cookieStore = await cookies();
  const storedState = cookieStore.get(STATE_COOKIE)?.value;
  cookieStore.delete(STATE_COOKIE);

  if (!returnedState || !storedState || returnedState !== storedState) {
    return errorResponse(request, "Invalid OAuth state");
  }
  if (!code) return errorResponse(request, "Authorization code is missing");

  let stage = "token";
  try {
    const accessToken = await exchangeCode(code);
    stage = "profile";
    const identity = await loadProfile(accessToken);
    const subject =
      stringValue(identity.identificacao) ??
      stringValue(identity.matricula) ??
      stringValue(identity.username) ??
      stringValue(identity.email);
    if (!subject)
      return errorResponse(request, "SUAP returned an invalid identity", 502);

    const syncSecret = process.env.SUAP_SYNC_SECRET;
    const username =
      stringValue(identity.identificacao) ??
      stringValue(identity.matricula) ??
      stringValue(identity.username) ??
      subject;
    const email = stringValue(identity.email);
    const name = stringValue(identity.nome) ?? stringValue(identity.name);
    const photo =
      stringValue(identity.url_foto_75x100) ?? stringValue(identity.photo);
    const course = stringValue(identity.curso) ?? stringValue(identity.course);
    const campus = stringValue(identity.campus);
    if (!syncSecret) {
      return errorResponse(
        request,
        "User synchronization is not configured",
        500,
      );
    }

    stage = "backend-sync";
    const userResponse = await fetchBackend("users/suap", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-SUAP-Sync-Secret": syncSecret,
      },
      body: JSON.stringify({ username, email, name, photo, course, campus }),
      cache: "no-store",
    });
    if (!userResponse.ok) {
      console.error("[SUAP OAuth] backend synchronization rejected request", {
        status: userResponse.status,
      });
      return errorResponse(request, "Unable to synchronize SUAP user", 502);
    }

    stage = "backend-login";
    const loginResponse = await fetchBackend("login/oauth", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-SUAP-Sync-Secret": syncSecret,
      },
      body: JSON.stringify({ user_id: username }),
      cache: "no-store",
    });
    const loginData = (await loginResponse.json().catch(() => null)) as {
      access_token?: unknown;
    } | null;
    if (!loginResponse.ok || typeof loginData?.access_token !== "string") {
      console.error("[SUAP OAuth] backend token exchange failed", {
        status: loginResponse.status,
      });
      return errorResponse(request, "Unable to authenticate SUAP user", 502);
    }

    const user = (await userResponse.json()) as {
      username?: unknown;
      user_id?: unknown;
      email?: unknown;
      role?: unknown;
      id?: unknown;
    };
    const persistedUsername =
      stringValue(user.username) ?? stringValue(user.user_id) ?? username;

    await createSession({
      subject: String(user.id ?? user.user_id ?? subject),
      accessToken: loginData.access_token,
      username: persistedUsername,
      email: stringValue(user.email) ?? email,
      name,
      isAdmin: user.role === "ADMIN",
      isAdminMaster: false,
    });
    return NextResponse.redirect(new URL("/", request.url));
  } catch (error) {
    console.error("[SUAP OAuth] callback failed", {
      stage,
      message: error instanceof Error ? error.message : "Unknown error",
    });
    return errorResponse(
      request,
      "Unable to complete SUAP authentication",
      502,
    );
  }
}
