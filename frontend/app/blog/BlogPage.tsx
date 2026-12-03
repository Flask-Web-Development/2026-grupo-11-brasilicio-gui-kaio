"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { Bricolage_Grotesque, Source_Serif_4 } from "next/font/google";

import { getPublicPosts } from "@/lib/api/endpoints/posts";
import { getTags } from "@/lib/api/endpoints/tags";
import type { PostSummary } from "@/types/post";
import type { Tag } from "@/types/tag";

const display = Bricolage_Grotesque({ subsets: ["latin"] });
const reading = Source_Serif_4({ subsets: ["latin"] });

const LOGO_URL =
  "https://ead.ifrn.edu.br/portal/wp-content/uploads/2023/02/ifrn-logo.png";

const POSTS_PER_PAGE = 9;
const SEARCH_DEBOUNCE_MS = 400;

// o tipo PublicPost ainda não tem imagem: lê image_url se existir
const imageOf = (post: PostSummary) =>
  (post as PostSummary & { image_url?: string | null }).image_url ?? null;

const longDate = (date: string | null) =>
  date
    ? new Date(date).toLocaleDateString("pt-BR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : "Erro desconhecido";

const chipClass = (active: boolean) =>
  `rounded-full border px-3 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 ${
    active
      ? "border-green-900 bg-green-900 text-white"
      : "border-slate-300 text-slate-600 hover:border-green-700 hover:text-green-800"
  }`;

export default function BlogView() {
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");

  // search = o que está digitado | q = termo aplicado na API (com debounce)
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [tagId, setTagId] = useState("");

  const loaderRef = useRef<HTMLDivElement | null>(null);

  // Controle de paginação em refs: o IntersectionObserver nunca lê valor velho
  const loadingRef = useRef(false);
  const hasNextRef = useRef(false);
  const failedRef = useRef(false);
  const nextPageRef = useRef(1); // a API começa na página 1
  const requestRef = useRef(0); // descarta respostas de buscas antigas

  const hasFilters = q !== "" || tagId !== "";

  // reset=true: nova busca (página 1). reset=false: próxima página.
  const load = useCallback(
    async (reset: boolean) => {
      if (
        !reset &&
        (loadingRef.current || !hasNextRef.current || failedRef.current)
      )
        return;

      const id = ++requestRef.current;
      const page = reset ? 1 : nextPageRef.current;

      if (reset) {
        hasNextRef.current = false; // segura o scroll infinito durante a nova busca
        setPosts([]);
        setTotal(null);
        setHasMore(true);
      }
      loadingRef.current = true;
      failedRef.current = false;
      setIsLoading(true);
      setError("");

      try {
        const data = await getPublicPosts({
          page,
          per_page: POSTS_PER_PAGE,
          q,
          tag_id: tagId,
        });
        if (id !== requestRef.current) return;

        setPosts((prev) => (reset ? data.items : [...prev, ...data.items]));
        setTotal(data.total);
        setHasMore(data.has_next);
        hasNextRef.current = data.has_next;
        nextPageRef.current = data.page + 1;
      } catch (e) {
        if (id !== requestRef.current) return;
        failedRef.current = true;
        setError(errorMessage(e));
      } finally {
        if (id === requestRef.current) {
          loadingRef.current = false;
          setIsLoading(false);
        }
      }
    },
    [q, tagId],
  );

  // Carga inicial e sempre que busca/tag mudam. O requestRef já protege do
  // StrictMode, então o didInit não é mais necessário.
  useEffect(() => {
    load(true);
  }, [load]);

  useEffect(() => {
    getTags()
      .then(setTags)
      .catch(() => {});
  }, []);

  // Busca enquanto digita, com debounce
  useEffect(() => {
    const timer = setTimeout(() => setQ(search.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search]);

  // Scroll infinito (recriar ao mudar posts.length reavalia se o sentinela ainda está visível)
  useEffect(() => {
    const self = loaderRef.current;
    if (!self) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          load(false);
        }
      },
      { root: null, rootMargin: "300px", threshold: 0 },
    );

    observer.observe(self);
    return () => observer.disconnect();
  }, [load, posts.length]);

  function clearFilters() {
    setSearch("");
    setQ("");
    setTagId("");
  }

  function retry() {
    failedRef.current = false;
    load(posts.length === 0);
  }

  return (
    <div
      className={`${display.className} flex min-h-[calc(100svh-5rem)] flex-col bg-slate-200 text-slate-700 md:min-h-[calc(100svh-4rem)]`}
    >
      <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[17rem_1fr] lg:gap-8 lg:py-12">
        <div className="rounded-2xl border border-slate-300 bg-white p-6 lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-3xl font-extrabold tracking-tight text-green-950">
            Publicações
          </h2>
          <p className="mt-3 text-slate-600">
            O que acontece no campus Parnamirim, contado por quem participa.
          </p>

          <form
            role="search"
            className="mt-6"
            onSubmit={(e) => {
              e.preventDefault();
              setQ(search.trim());
            }}
          >
            <label htmlFor="blog-search" className="sr-only">
              Buscar publicações
            </label>
            <input
              id="blog-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar publicações"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-slate-700 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            />
          </form>

          {tags.length > 0 && (
            <div
              className="mt-4 flex flex-wrap gap-2"
              role="group"
              aria-label="Filtrar por tag"
            >
              <button
                type="button"
                aria-pressed={tagId === ""}
                onClick={() => setTagId("")}
                className={chipClass(tagId === "")}
              >
                Todas
              </button>
              {tags.map((t) => {
                const id = String(t.tag_id);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={tagId === id}
                    onClick={() => setTagId(tagId === id ? "" : id)}
                    className={chipClass(tagId === id)}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>
          )}

          <p
            className="mt-6 border-t border-slate-200 pt-4 text-sm text-slate-500"
            aria-live="polite"
          >
            {posts.length} de {total ?? "…"}
          </p>
        </div>

        <div className="min-w-0">
          {posts.length > 0 && (
            <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-300 bg-white">
              {posts.map((post) => {
                const image = imageOf(post);
                return (
                  <li key={post.post_id}>
                    <Link
                      href={`/blog/${encodeURIComponent(post.slug)}`}
                      className={`group flex flex-col gap-4 border-l-4 p-5 transition-colors hover:bg-slate-50 focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-green-700 sm:flex-row sm:gap-6 sm:p-6 ${
                        post.is_fixed
                          ? "border-amber-400"
                          : "border-transparent"
                      }`}
                    >
                      <div className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl bg-slate-100 sm:w-56 sm:shrink-0 sm:self-start">
                        {image ? (
                          <img
                            src={image}
                            alt=""
                            loading="lazy"
                            className="size-full object-cover"
                          />
                        ) : (
                          <img src={LOGO_URL} alt="" className="size-14" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        {post.is_fixed && (
                          <span className="mb-3 inline-block rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                            Fixado
                          </span>
                        )}

                        <h3 className="text-xl font-bold leading-snug tracking-tight text-green-950 transition-colors group-hover:text-green-700 sm:text-2xl">
                          {post.title}
                        </h3>

                        <p
                          className={`${reading.className} mt-2 line-clamp-2 max-w-prose text-lg leading-relaxed text-slate-600`}
                        >
                          {post.subtitle || post.excerpt}
                        </p>

                        {post.tags.length > 0 && (
                          <ul
                            className="mt-3 flex flex-wrap gap-2"
                            aria-label="Tags"
                          >
                            {post.tags.map((t) => {
                              const active = tagId === String(t.tag_id);
                              return (
                                <li
                                  key={t.tag_id}
                                  className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                                    active
                                      ? "bg-green-100 text-green-800"
                                      : "bg-slate-100 text-slate-600"
                                  }`}
                                >
                                  {t.name}
                                </li>
                              );
                            })}
                          </ul>
                        )}

                        {/* regra da API: quem editou por último; se nunca editou, quem publicou */}
                        <p className="mt-3 text-sm text-slate-500">
                          {longDate(post.published_at) ?? "Data não informada"}
                          {(post.updated_by_name ?? post.published_by_name)
                            ? `, por ${post.updated_by_name ?? post.published_by_name}`
                            : ""}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}

          {isLoading && (
            <div className="flex items-center gap-2 py-8 text-sm text-slate-600">
              <span className="size-1.5 animate-pulse rounded-full bg-green-700 motion-reduce:animate-none" />
              {posts.length === 0
                ? "Carregando publicações"
                : "Carregando mais publicações"}
            </div>
          )}

          {error && (
            <div className="flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-white p-6">
              <p className="text-sm text-red-700">
                Não foi possível carregar as publicações. {error}
              </p>
              <button
                type="button"
                onClick={retry}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-green-700 hover:text-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
              >
                Tentar novamente
              </button>
            </div>
          )}

          {!isLoading && !error && posts.length === 0 && (
            <div className="flex flex-col items-start gap-3 rounded-2xl border border-slate-300 bg-white p-6">
              <p className="text-slate-600">
                {hasFilters
                  ? "Nenhuma publicação encontrada. Tente outro termo ou outra tag."
                  : "Ainda não há publicações."}
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-green-700 hover:text-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          )}

          {!hasMore && !isLoading && !error && posts.length > 0 && (
            <p className="py-8 text-sm text-slate-600">
              Isso é tudo por enquanto.
            </p>
          )}
        </div>
      </div>

      <div ref={loaderRef} className="h-10 w-full" />
    </div>
  );
}
