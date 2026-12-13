import Link from "next/link";

import { reading } from "@/lib/fonts";
import { ui } from "@/lib/ui";
import { APP_VERSION, RELEASE_NOTES_URL } from "@/lib/version";

export default function LandingPage() {
  return (
    <section className="flex h-full items-center bg-black px-4 sm:px-6">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 md:grid-cols-2">
        {/* Texto */}
        <div>
          <span className={ui.eyebrowGold}>IFRN · Campus Parnamirim</span>

          <h1 className="mt-5 max-w-lg font-serif text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">
            O blog do IFPAR: novidades, pesquisa, extensão e histórias do campus
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-white/60">
            Um espaço para acompanhar projetos, notícias e conquistas de alunos
            e professores, e para ficar por dentro do que acontece no IFPAR.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/blog" className={ui.goldBtn}>
              Ler o blog
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                className="size-4"
              >
                <path
                  d="M5 12h14M13 6l6 6-6 6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </div>
        </div>

        {/* Elemento visual — fio + versão atual do portal, ecoando o header */}
        <div className="hidden md:block">
          <div className="border-l-2 border-[#D4A017]/40 pl-8">
            <span className={ui.eyebrowMuted}>Versão atual</span>
            <p
              className={`${reading.className} mt-2 text-6xl font-bold lining-nums text-white/50`}
            >
              v{APP_VERSION}
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/40">
              Um projeto feito por estudantes que segue crescendo a cada versão.
            </p>
            <a
              href={RELEASE_NOTES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-4 inline-block text-sm ${ui.goldLink}`}
            >
              Ver o que há de novo <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
