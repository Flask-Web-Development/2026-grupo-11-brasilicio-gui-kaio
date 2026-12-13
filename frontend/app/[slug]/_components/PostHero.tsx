import PageHero from "@/components/layout/PageHero";
import BackLink from "@/components/ui/BackLink";
import Badge from "@/components/ui/Badge";

import { reading } from "@/lib/fonts";
import { ui } from "@/lib/ui";

type PostHeroProps = {
  title: string;
  subtitle: string | null;
  isFixed: boolean;
};

// topo do post: voltar, selo "Fixado", título e subtítulo
export default function PostHero({ title, subtitle, isFixed }: PostHeroProps) {
  return (
    <PageHero>
      <BackLink href="/blog">Voltar para publicações</BackLink>

      <div
        className={`mt-5 max-w-3xl border-l-4 pl-4 sm:pl-5 ${
          isFixed ? "border-amber-400" : "border-transparent"
        }`}
      >
        {isFixed && (
          <Badge tone={ui.tone.highlight} className="mb-3 inline-block">
            Fixado
          </Badge>
        )}

        <h1 className="text-balance text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
          {title}
        </h1>

        {subtitle && (
          <p
            className={`${reading.className} mt-3 text-base leading-relaxed text-green-100/80 sm:text-lg`}
          >
            {subtitle}
          </p>
        )}
      </div>
    </PageHero>
  );
}
