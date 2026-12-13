"use client";

// Aviso de cookies com consentimento: o Google Analytics só é carregado depois que a pessoa clica em aceitar
// Se ela recusar, nenhum script do Google é carregado; nada é coletado
// A escolha fica salva em localStorage

import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { ui } from "@/lib/ui";

// ID do contêiner do Google Tag Manager (ex.: GTM-XXXXXXX), definido no .env.
// Sem ele, nenhum script do Google é carregado.
const GOOGLE_TAG_MANAGER_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() ?? "";
// ID de medição do GA4 (ex.: G-XXXXXXXXXX), usado para pausar o Analytics
// nas páginas que não devem ser medidas.
const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID?.trim() ?? "";
const STORAGE_KEY = "pae-cookie";

// Páginas que não enviam NADA ao Google (nem visualização, nem tempo de
// permanência, nem rolagem): login, área administrativa e cada solicitação da
// Ouvidoria (o título da aba tem o assunto da solicitação).
const UNTRACKED_PATHS = /^\/(admin|auth|ouvidoria\/)/;
const PRIVACY_URL = "/privacidade";

// O Analytics só é carregado no site oficial: localhost e as prévias da vercel não enviam dados
const PRODUCTION_HOST = "pae-ifpar.vercel.app";

type Choice = "granted" | "denied" | null | undefined;

export default function CookieConsent() {
  const [choice, setChoice] = useState<Choice>(undefined);
  const [isProduction, setIsProduction] = useState(false);
  const pathname = usePathname();

  // window["ga-disable-<ID>"] = true é o jeito oficial de desligar o GA4:
  // enquanto estiver true, nenhum evento é enviado. Muda a cada troca de página.
  useEffect(() => {
    if (!GA_MEASUREMENT_ID) return;
    (window as unknown as Record<string, unknown>)[
      `ga-disable-${GA_MEASUREMENT_ID}`
    ] = UNTRACKED_PATHS.test(pathname ?? "");
  }, [pathname]);

  useEffect(() => {
    const handleSetCookie = () => {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      setIsProduction(window.location.hostname === PRODUCTION_HOST);
      setChoice(saved === "granted" || saved === "denied" ? saved : null);
    };

    handleSetCookie();
  }, [setIsProduction, setChoice]);

  function decide(value: Choice) {
    window.localStorage.setItem(STORAGE_KEY, value ?? "");

    setChoice(value);
  }

  return (
    <>
      {choice === "granted" && isProduction && GOOGLE_TAG_MANAGER_ID && (
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GOOGLE_TAG_MANAGER_ID}');`}
        </Script>
      )}

      {choice === null && (
        <div
          role="region"
          aria-label="Aviso de cookies"
          className="fixed inset-x-4 bottom-4 z-[110] mx-auto max-w-2xl rounded-2xl border border-slate-300 bg-white p-5 shadow-xl sm:flex sm:items-center sm:gap-6"
        >
          <p className="text-sm leading-6 text-slate-700">
            Usamos cookies do Google Analytics para contar visitas e melhorar o
            portal. Leia nossa{" "}
            <Link
              href={PRIVACY_URL}
              className={ui.textLink}
            >
              página de privacidade
            </Link>{" "}
            para entender o que coletamos.
          </p>
          <div className="mt-4 flex shrink-0 gap-3 sm:mt-0">
            <button
              type="button"
              onClick={() => decide("denied")}
              className={`rounded-full border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 ${ui.pressable} hover:bg-slate-100 active:bg-slate-200 ${ui.focus}`}
            >
              Recusar
            </button>
            <button
              type="button"
              onClick={() => decide("granted")}
              className={`rounded-full bg-green-700 px-5 py-2 text-sm font-medium text-white ${ui.pressable} hover:bg-green-800 active:bg-green-900 ${ui.focus}`}
            >
              Aceitar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
