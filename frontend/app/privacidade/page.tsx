import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, Source_Serif_4 } from "next/font/google";
import { FiChevronLeft } from "react-icons/fi";

import Header from "@/components/Header";

const display = Bricolage_Grotesque({ subsets: ["latin"] });
const reading = Source_Serif_4({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Privacidade e Cookies",
};

const sectionTitle = "mt-10 text-xl font-bold text-green-950 sm:text-2xl";
const paragraph = "mt-4";

export default function PrivacyPage() {
  return (
    <div className="grid grid-rows-[5rem_1fr] md:grid-rows-[4rem_1fr] min-h-screen">
      <div className="sticky top-0 z-100">
        <Header />
      </div>

      <div
        className={`${display.className} min-h-[calc(100svh-5rem)] bg-slate-200 text-slate-700 md:min-h-[calc(100svh-4rem)]`}
      >
        <header className="bg-green-950">
          <div className="mx-auto w-full max-w-5xl px-4 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-6">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-full border border-green-100/40 bg-green-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <FiChevronLeft aria-hidden="true" />
              Voltar para publicações
            </Link>
            <div className="mt-5 max-w-3xl border-l-4 border-green-400 pl-4 sm:pl-5">
              <h1 className="text-balance text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
                Privacidade e cookies
              </h1>
              <p
                className={`${reading.className} mt-3 text-base leading-relaxed text-green-100/80 sm:text-lg`}
              >
                Como o PAE - IFPAR usa cookies e quais dados coleta.
              </p>
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
          <article
            className={`${reading.className} max-w-3xl rounded-2xl border border-slate-300 bg-white p-6 text-lg leading-8 sm:p-10`}
          >
            <h2
              className={`${display.className} text-xl font-bold text-green-950 sm:text-2xl`}
            >
              Estatísticas de acesso
            </h2>
            <p className={paragraph}>
              O PAE - IFPAR usa o Google Analytics para saber quantas pessoas
              visitam o portal e quais páginas são mais acessadas. Essa coleta
              só acontece se você clicar em <strong>“Aceitar”</strong> no aviso
              de cookies. Se recusar, o Analytics não coleta nenhum dado da sua
              visita.
            </p>
            <p className={paragraph}>
              Quando você aceita, são registradas informações como as páginas
              visitadas, o tempo de navegação, o tipo de dispositivo e a cidade
              aproximada. Esses dados não incluem seu nome, sua matrícula ou o
              que você escreve na Ouvidoria, e são usados apenas para melhorar o
              portal.
            </p>

            <h2 className={`${display.className} ${sectionTitle}`}>
              Cookie de login
            </h2>
            <p className={paragraph}>
              O portal também usa um cookie necessário para manter você
              conectado depois de entrar com a sua conta do SUAP. Ele não é
              usado para estatísticas, e a sua senha do SUAP nunca é guardada
              pelo PAE - IFPAR.
            </p>

            <h2 className={`${display.className} ${sectionTitle}`}>
              Como mudar sua escolha
            </h2>
            <p className={paragraph}>
              Para mudar sua escolha sobre os cookies de estatística, apague os
              dados deste site no seu navegador. O aviso aparecerá de novo na
              próxima visita.
            </p>

            <h2 className={`${display.className} ${sectionTitle}`}>
              Um projeto estudantil
            </h2>
            <p className={paragraph}>
              O PAE - IFPAR é uma iniciativa de estudantes do IFRN – Campus
              Parnamirim e não é um sistema oficial do IFRN. Saiba mais na{" "}
              <Link
                href="/blog/sobre-pae-ifpar"
                className="font-medium text-green-800 underline underline-offset-2"
              >
                notícia sobre o PAE - IFPAR
              </Link>
              .
            </p>
          </article>
        </div>
      </div>
    </div>
  );
}
