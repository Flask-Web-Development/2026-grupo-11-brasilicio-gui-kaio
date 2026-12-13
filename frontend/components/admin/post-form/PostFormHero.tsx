import type { RefObject } from "react";

import PageHero from "@/components/layout/PageHero";
import BackLink from "@/components/ui/BackLink";
import Badge from "@/components/ui/Badge";

import { reading } from "@/lib/fonts";
import { ui } from "@/lib/ui";

// campo escrito sobre a faixa verde: só a linha de baixo, texto branco
const bandInput =
  "w-full border-0 border-b-2 border-green-100/30 bg-transparent text-white placeholder:text-green-100/40 focus:border-amber-400 focus:outline-none";

type PostFormHeroProps = {
  mode: "create" | "edit";
  fixedPreview: boolean; // mostra a faixa e o selo "Fixado", como no blog
  title: string;
  onTitleChange: (value: string) => void;
  subtitle: string;
  onSubtitleChange: (value: string) => void;
  titleRef: RefObject<HTMLInputElement | null>;
};

// topo do editor de post: voltar, título e subtítulo escritos sobre a faixa verde
export default function PostFormHero({
  mode,
  fixedPreview,
  title,
  onTitleChange,
  subtitle,
  onSubtitleChange,
  titleRef,
}: PostFormHeroProps) {
  return (
    <PageHero>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackLink href="/admin/dashboard">Voltar para posts</BackLink>
        <h1 className="text-base font-semibold text-green-100">
          {mode === "create" ? "Novo post" : "Editar post"}
        </h1>
      </div>

      <div
        className={`mt-5 max-w-3xl border-l-4 pl-4 sm:pl-5 ${
          fixedPreview ? "border-amber-400" : "border-transparent"
        }`}
      >
        {fixedPreview && (
          <Badge tone={ui.tone.highlight} className="mb-3 inline-block">
            Fixado
          </Badge>
        )}

        <label htmlFor="post-title" className="block text-sm text-green-100/80">
          Título
        </label>
        <input
          ref={titleRef}
          id="post-title"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Título da publicação"
          className={`${bandInput} pb-2 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-4xl`}
        />

        <label
          htmlFor="post-subtitle"
          className="mt-4 block text-sm text-green-100/80"
        >
          Subtítulo (opcional)
        </label>
        <input
          id="post-subtitle"
          value={subtitle}
          onChange={(e) => onSubtitleChange(e.target.value)}
          placeholder="Uma frase que resume a publicação"
          className={`${reading.className} ${bandInput} border-b pb-1.5 text-base text-green-100 sm:text-lg`}
        />
      </div>
    </PageHero>
  );
}
