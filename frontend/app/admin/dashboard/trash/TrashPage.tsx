"use client";

import { useCallback, useEffect, useState } from "react";

import AdminShell from "@/components/admin/AdminShell";

import { getPostTrash, restorePost } from "@/lib/api/endpoints/posts";
import { errorMessage } from "@/lib/errors";
import { formatShortDate } from "@/lib/format";
import { ui } from "@/lib/ui";

import type { Post } from "@/types/post";

const TRASH_DAYS = 60;
const DAY_MS = 86_400_000;

const daysLabel = (left: number) =>
  left === 0
    ? "Será apagado hoje"
    : left === 1
      ? "Será apagado em 1 dia"
      : `Será apagado em ${left} dias`;

export default function TrashPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [now] = useState(() => Date.now());

  const load = useCallback(async () => {
    setError("");
    try {
      setPosts(await getPostTrash());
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

  async function handleRestore(post: Post) {
    setError("");
    setRestoringId(post.post_id);
    try {
      await restorePost(post.post_id);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setRestoringId(null);
    }
  }

  const daysLeft = (deletedAt: string | null) =>
    deletedAt
      ? Math.max(
          0,
          TRASH_DAYS - Math.floor((now - Date.parse(deletedAt)) / DAY_MS),
        )
      : null;

  return (
    <AdminShell
      active="trash"
      title="Lixeira"
      description="Posts excluídos ficam aqui por 60 dias e depois são apagados de vez. Restaurar devolve o post como rascunho."
    >
      {error && (
        <div className="mb-4 flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-white p-6">
          <p className="text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              load();
            }}
            className={ui.secondaryBtn}
          >
            Tentar novamente
          </button>
        </div>
      )}

      {loading && posts.length === 0 && !error && (
        <ul
          className={`${ui.panel} animate-pulse divide-y divide-slate-200 motion-reduce:animate-none`}
          role="status"
          aria-label="Carregando lixeira"
        >
          {[0, 1].map((i) => (
            <li key={i} className="space-y-3 p-5">
              <div className="h-5 w-2/3 rounded bg-slate-200" />
              <div className="h-4 w-1/2 rounded bg-slate-200" />
            </li>
          ))}
        </ul>
      )}

      {!loading && posts.length === 0 && !error && (
        <div className={`${ui.panel} p-8 text-center`}>
          <p className="text-lg font-bold text-green-950">
            A lixeira está vazia
          </p>
          <p className="mt-1 text-slate-600">
            Os posts que você excluir aparecem aqui.
          </p>
        </div>
      )}

      {posts.length > 0 && (
        <ul className={`${ui.panel} divide-y divide-slate-200 overflow-hidden`}>
          {posts.map((p) => {
            const left = daysLeft(p.deleted_at);
            return (
              <li
                key={p.post_id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <div className="min-w-0">
                  <p className="line-clamp-2 text-lg font-bold leading-snug text-green-950">
                    {p.title}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-slate-500">
                    /{p.slug}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Excluído em {formatShortDate(p.deleted_at) ?? "-"}
                    {p.deleted_by_name ? ` por ${p.deleted_by_name}` : ""}
                  </p>
                  {left !== null && (
                    <span
                      className={`mt-2 inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${
                        left <= 7
                          ? "bg-red-100 text-red-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {daysLabel(left)}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={restoringId === p.post_id}
                  onClick={() => handleRestore(p)}
                  className={`${ui.secondaryBtn} shrink-0`}
                >
                  {restoringId === p.post_id ? "Restaurando..." : "Restaurar"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </AdminShell>
  );
}
