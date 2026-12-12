"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BiSearch,
  BiSolidEdit,
  BiSolidFilePlus,
  BiSolidTrash,
} from "react-icons/bi";

import AdminShell from "@/components/admin/AdminShell";

import {
  deletePost,
  getPostDashboard,
  getPosts,
} from "@/lib/api/endpoints/posts";
import { errorMessage } from "@/lib/errors";
import { formatShortDate } from "@/lib/format";
import { ui } from "@/lib/ui";

import { PostStatus } from "@/types/post";
import type { Post, PostDashboard } from "@/types/post";

const isPublished = (p: Post) => p.status === PostStatus.PUBLICADO;

const publicationLine = (p: Post) =>
  p.published_at
    ? `Publicado${p.published_by_name ? ` por ${p.published_by_name}` : ""} em ${formatShortDate(p.published_at)}`
    : "Ainda não publicado";

const editLine = (p: Post) =>
  p.updated_at && p.updated_by_name
    ? `Editado por ${p.updated_by_name} em ${formatShortDate(p.updated_at)}`
    : null;

export default function DashboardPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [stats, setStats] = useState<PostDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | PostStatus>("");

  const [toDelete, setToDelete] = useState<Post | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const [p, s] = await Promise.all([getPosts(), getPostDashboard()]);
      setPosts(p);
      setStats(s);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const handleLoad = () => load();

    handleLoad();
  }, [load]);

  // Esc fecha o modal de exclusão
  useEffect(() => {
    if (!toDelete) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !deleting) setToDelete(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toDelete, deleting]);

  function retry() {
    setLoading(true);
    load();
  }

  function askDelete(post: Post) {
    setDeleteError("");
    setToDelete(post);
  }

  // exclusão lógica: o post vai para a lixeira por 60 dias
  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deletePost(toDelete.post_id);
      setToDelete(null);
      await load();
    } catch (e) {
      setDeleteError(errorMessage(e));
    } finally {
      setDeleting(false);
    }
  }

  const normalized = query.trim().toLowerCase();
  const filtered = posts.filter(
    (p) =>
      (!statusFilter || p.status === statusFilter) &&
      (!normalized ||
        p.title.toLowerCase().includes(normalized) ||
        p.slug.toLowerCase().includes(normalized) ||
        (p.published_by_name ?? "").toLowerCase().includes(normalized)),
  );

  const tiles: [string, number | undefined][] = [
    ["Total", stats?.total],
    ["Publicados", stats?.published],
    ["Rascunhos", stats?.drafts],
  ];

  const filters: { value: "" | PostStatus; label: string }[] = [
    { value: "", label: "Todos" },
    { value: PostStatus.PUBLICADO, label: "Publicados" },
    { value: PostStatus.RASCUNHO, label: "Rascunhos" },
  ];

  return (
    <AdminShell
      active="posts"
      title="Posts"
      description="Gerencie as publicações do blog."
      actions={
        <Link href="/admin/dashboard/newpost" className={ui.primaryBtn}>
          <BiSolidFilePlus size={20} aria-hidden="true" />
          Novo post
        </Link>
      }
    >
      <dl className={`${ui.panel} grid grid-cols-3 divide-x divide-slate-200`}>
        {tiles.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse px-4 py-5 sm:px-6">
            <dt className="mt-1 text-sm text-slate-500">{label}</dt>
            <dd className="text-3xl font-extrabold tracking-tight text-green-950">
              {value ?? "–"}
            </dd>
          </div>
        ))}
      </dl>

      {posts.length > 0 && (
        <div className="mt-6 flex flex-col gap-3">
          <div className="relative">
            <BiSearch
              size={20}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por título, slug ou autor"
              aria-label="Buscar posts"
              className={`${ui.input} pl-10`}
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filtrar por status"
          >
            {filters.map((f) => (
              <button
                key={f.label}
                type="button"
                aria-pressed={statusFilter === f.value}
                onClick={() => setStatusFilter(f.value)}
                className={ui.chip(statusFilter === f.value)}
              >
                {f.label}
              </button>
            ))}
            <span className="ml-auto text-sm text-slate-500" aria-live="polite">
              {filtered.length} de {posts.length}
            </span>
          </div>
        </div>
      )}

      <div className="mt-4">
        {error && (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-white p-6">
            <p className="text-sm text-red-700">
              Não foi possível carregar os posts. {error}
            </p>
            <button type="button" onClick={retry} className={ui.secondaryBtn}>
              Tentar novamente
            </button>
          </div>
        )}

        {!error && loading && posts.length === 0 && (
          <ul
            className={`${ui.panel} animate-pulse divide-y divide-slate-200 motion-reduce:animate-none`}
            role="status"
            aria-label="Carregando posts"
          >
            {[0, 1, 2].map((i) => (
              <li key={i} className="space-y-3 p-5">
                <div className="h-4 w-24 rounded bg-slate-200" />
                <div className="h-5 w-2/3 rounded bg-slate-200" />
                <div className="h-4 w-1/2 rounded bg-slate-200" />
              </li>
            ))}
          </ul>
        )}

        {!error && !loading && posts.length === 0 && (
          <div className={`${ui.panel} p-8 text-center`}>
            <p className="text-lg font-bold text-green-950">
              Nenhum post ainda
            </p>
            <p className="mt-1 text-slate-600">
              Crie o primeiro post para ele aparecer no blog.
            </p>
          </div>
        )}

        {!error && posts.length > 0 && filtered.length === 0 && (
          <div
            className={`${ui.panel} flex flex-col items-center gap-3 p-8 text-center`}
          >
            <p className="text-slate-600">
              Nenhum post encontrado com esses filtros.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setStatusFilter("");
              }}
              className={ui.secondaryBtn}
            >
              Limpar filtros
            </button>
          </div>
        )}

        {filtered.length > 0 && (
          <ul
            className={`${ui.panel} divide-y divide-slate-200 overflow-hidden`}
          >
            {filtered.map((p) => {
              const edited = editLine(p);
              return (
                <li
                  key={p.post_id}
                  className={`flex flex-col gap-4 border-l-4 p-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6 ${
                    p.is_fixed ? "border-amber-400" : "border-transparent"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                          isPublished(p)
                            ? "bg-green-100 text-green-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {isPublished(p) ? "Publicado" : "Rascunho"}
                      </span>
                      {p.is_fixed && (
                        <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                          Fixado
                        </span>
                      )}
                    </div>

                    <p className="mt-2 line-clamp-2 text-lg font-bold leading-snug text-green-950">
                      {p.title}
                    </p>
                    <p className="mt-0.5 truncate text-sm text-slate-500">
                      /{p.slug}
                    </p>

                    {p.tags.length > 0 && (
                      <ul
                        className="mt-2 flex flex-wrap gap-1.5"
                        aria-label="Tags"
                      >
                        {p.tags.map((t) => (
                          <li
                            key={t.tag_id}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                          >
                            {t.name}
                          </li>
                        ))}
                      </ul>
                    )}

                    <p className="mt-2 text-sm text-slate-500">
                      {publicationLine(p)}
                    </p>
                    {edited && (
                      <p className="text-sm text-slate-500">{edited}</p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    {isPublished(p) && (
                      <Link
                        href={`/blog/${encodeURIComponent(p.slug)}`}
                        className={ui.secondaryBtn}
                      >
                        Ver no blog
                      </Link>
                    )}
                    <Link
                      href={`/admin/dashboard/edit/${p.post_id}`}
                      className={ui.secondaryBtn}
                    >
                      <BiSolidEdit size={18} aria-hidden="true" />
                      Editar
                    </Link>
                    <button
                      type="button"
                      onClick={() => askDelete(p)}
                      className={ui.dangerBtn}
                    >
                      <BiSolidTrash size={18} aria-hidden="true" />
                      Excluir
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {toDelete && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-4 sm:items-center"
          onClick={() => !deleting && setToDelete(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            aria-describedby="delete-desc"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-300 bg-white p-6 shadow-xl"
          >
            <h3 id="delete-title" className="text-xl font-bold text-green-950">
              Mover para a lixeira?
            </h3>
            <p id="delete-desc" className="mt-2 text-slate-600">
              “{toDelete.title}” sai do blog e fica na lixeira por 60 dias.
              Nesse prazo você pode restaurá-lo, e ele volta como rascunho.
              Depois disso, é apagado de vez.
            </p>

            {deleteError && (
              <p className="mt-3 text-sm text-red-700">{deleteError}</p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                autoFocus
                disabled={deleting}
                onClick={() => setToDelete(null)}
                className={ui.secondaryBtn}
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className={ui.dangerSolidBtn}
              >
                {deleting ? "Movendo..." : "Mover para a lixeira"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
