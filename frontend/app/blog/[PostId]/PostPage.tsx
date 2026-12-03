"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { Bricolage_Grotesque, Source_Serif_4 } from "next/font/google";
import { FiChevronLeft } from "react-icons/fi";
import DOMPurify from "dompurify";

import { getPublicPost } from "@/lib/api/endpoints/posts";
import type { PublicPost } from "@/types/post";

const display = Bricolage_Grotesque({ subsets: ["latin"] });
const reading = Source_Serif_4({ subsets: ["latin"] });

const shell = `${display.className} min-h-[calc(100svh-5rem)] bg-slate-200 text-slate-700 md:min-h-[calc(100svh-4rem)]`;

const focusGreen =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700";
const secondaryButton = `rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-green-700 hover:text-green-800 ${focusGreen}`;

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : "Erro desconhecido";

// assume que o erro da API carrega o status HTTP em e.status; se não carregar,
// cai no estado de erro genérico (com "Tentar novamente")
const isNotFound = (e: unknown) =>
  typeof e === "object" &&
  e !== null &&
  "status" in e &&
  (e as { status?: unknown }).status === 404;

const longDate = (date: string | null) =>
  date
    ? new Date(date).toLocaleDateString("pt-BR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

// o tipo PublicPost ainda não tem imagem: lê image_url se existir
const imageOf = (post: PublicPost) =>
  (post as PublicPost & { image_url?: string | null }).image_url ?? null;

// O conteúdo é HTML gerado pelo TipTap. Sanitiza antes de renderizar e só deixa
// passar <iframe> de vídeo do YouTube (o resto dos iframes é removido).
let youtubeHookAdded = false;
function sanitizeContent(html: string) {
  if (!youtubeHookAdded) {
    DOMPurify.addHook("afterSanitizeAttributes", (node: Node) => {
      if (
        node instanceof HTMLIFrameElement &&
        !/^https:\/\/(www\.)?youtube(-nocookie)?\.com\/embed\//.test(
          node.getAttribute("src") ?? "",
        )
      ) {
        node.remove();
      }
    });
    youtubeHookAdded = true;
  }
  return DOMPurify.sanitize(html, {
    ADD_TAGS: ["iframe"],
    ADD_ATTR: ["allow", "allowfullscreen", "frameborder"],
  });
}

function PostSkeleton() {
  return (
    <div
      className={`${shell} animate-pulse motion-reduce:animate-none`}
      role="status"
    >
      <span className="sr-only">Carregando publicação</span>

      <div className="bg-green-950">
        <div className="mx-auto w-full max-w-5xl px-4 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-6">
          <div className="h-9 w-48 rounded-full bg-green-900" />
          <div className="mt-5 h-7 w-full max-w-2xl rounded bg-green-900 sm:h-9" />
          <div className="mt-3 h-4 w-full max-w-xl rounded bg-green-900" />
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-10 lg:py-12">
        <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-6 sm:p-10 lg:order-first">
          <div className="h-5 w-full rounded bg-slate-200" />
          <div className="h-5 w-full rounded bg-slate-200" />
          <div className="h-5 w-5/6 rounded bg-slate-200" />
          <div className="h-5 w-2/3 rounded bg-slate-200" />
        </div>
        <div className="space-y-4 lg:order-last">
          <div className="h-12 rounded bg-slate-300" />
          <div className="h-12 rounded bg-slate-300" />
        </div>
      </div>
    </div>
  );
}

// "id" agora recebe o SLUG da URL. Se o page.tsx não passar nada, lê da rota.
export default function PostPage({ id }: { id?: string }) {
  const params = useParams<{
    slug?: string;
    postId?: string;
    PostId?: string;
  }>();
  const slug = id ?? params.slug ?? params.postId ?? params.PostId ?? "";

  const [post, setPost] = useState<PublicPost | null>(null);
  const [error, setError] = useState("");
  const [missing, setMissing] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;

    getPublicPost(slug)
      .then((data) => {
        if (!cancelled) setPost(data);
      })
      .catch((e) => {
        if (cancelled) return;
        if (isNotFound(e)) setMissing(true);
        else setError(errorMessage(e));
      });

    return () => {
      cancelled = true;
    };
  }, [slug, attempt]);

  function retry() {
    setError("");
    setAttempt((n) => n + 1);
  }

  if (missing || !slug) notFound();

  if (error) {
    return (
      <div className={shell}>
        <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
          <div className="flex flex-col items-start gap-4 rounded-2xl border border-red-200 bg-white p-6">
            <p className="text-xl font-bold text-green-950">
              Não foi possível abrir esta publicação.
            </p>
            <p className="text-sm text-red-700">{error}</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={retry} className={secondaryButton}>
                Tentar novamente
              </button>
              <Link href="/blog" className={secondaryButton}>
                Voltar para publicações
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!post) return <PostSkeleton />;

  // regra da API: quem editou por último; se nunca editou, quem publicou
  const author = post.updated_by_name ?? post.published_by_name;
  const published = longDate(post.published_at);
  const edited = longDate(post.updated_at);
  const image = imageOf(post);

  return (
    <div className={shell}>
      <header className="bg-green-950">
        <div className="mx-auto w-full max-w-5xl px-4 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-6">
          <Link
            href="/blog"
            className="inline-flex items-center place-content-center gap-2 rounded-full border border-green-100/40 bg-green-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-green-100 hover:bg-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            <FiChevronLeft size={20} />
            Voltar para publicações
          </Link>

          <div
            className={`mt-5 max-w-3xl border-l-4 pl-4 sm:pl-5 ${
              post.is_fixed ? "border-amber-400" : "border-transparent"
            }`}
          >
            {post.is_fixed && (
              <span className="mb-3 inline-block rounded-md bg-amber-400 px-2 py-0.5 text-xs font-semibold text-green-950">
                Fixado
              </span>
            )}

            <h1 className="text-balance text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
              {post.title}
            </h1>

            {post.subtitle && (
              <p
                className={`${reading.className} mt-3 text-base leading-relaxed text-green-100/80 sm:text-lg`}
              >
                {post.subtitle}
              </p>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-10 lg:py-12">
        <aside
          aria-label="Informações da publicação"
          className="lg:order-last lg:sticky lg:top-24 lg:self-start"
        >
          <dl className="divide-y divide-slate-300 border-y border-slate-300">
            {author && (
              <div className="py-4">
                <dt className="text-sm text-slate-500">Autor</dt>
                <dd className="mt-1 font-semibold text-green-950">{author}</dd>
              </div>
            )}

            <div className="py-4">
              <dt className="text-sm text-slate-500">Publicado em</dt>
              <dd className="mt-1 font-semibold text-green-950">
                {published ? (
                  <time dateTime={post.published_at ?? undefined}>
                    {published}
                  </time>
                ) : (
                  "Data não informada"
                )}
              </dd>
            </div>

            {edited && edited !== published && (
              <div className="py-4">
                <dt className="text-sm text-slate-500">Atualizado em</dt>
                <dd className="mt-1 font-semibold text-green-950">
                  <time dateTime={post.updated_at ?? undefined}>{edited}</time>
                </dd>
              </div>
            )}

            {post.tags.length > 0 && (
              <div className="py-4">
                <dt className="text-sm text-slate-500">Tags</dt>
                <dd className="mt-2">
                  <ul className="flex flex-wrap gap-2">
                    {post.tags.map((t) => (
                      <li
                        key={t.tag_id}
                        className="rounded-md border border-slate-300 bg-white px-2 py-0.5 text-xs font-medium text-slate-600"
                      >
                        {t.name}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
        </aside>

        <article className="min-w-0 rounded-2xl border border-slate-300 bg-white p-6 sm:p-6 lg:order-first">
          {image && (
            <img
              src={image}
              alt=""
              className="mb-8 aspect-video w-full rounded-xl object-cover"
            />
          )}

          {/* content é HTML do TipTap (sanitizado). O dev front estiliza títulos, listas, citação, links e imagens. */}
          <div
            className={`${reading.className} max-w-prose text-lg leading-8 text-slate-700 sm:text-xl sm:leading-9`}
            dangerouslySetInnerHTML={{ __html: sanitizeContent(post.content) }}
          />

          <div className="mt-10 border-t border-slate-200 pt-6">
            <Link href="/blog" className={`inline-flex ${secondaryButton}`}>
              Voltar para publicações
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
