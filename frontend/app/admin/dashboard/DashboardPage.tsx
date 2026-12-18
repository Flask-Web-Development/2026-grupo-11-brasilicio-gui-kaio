"use client";

import { useState } from "react";
import Link from "next/link";
import { BiSolidFilePlus } from "react-icons/bi";

import AdminShell from "@/components/admin/AdminShell";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import ListSkeleton from "@/components/ui/ListSkeleton";
import Alert from "@/components/ui/Alert";

import { useAsyncData } from "@/hooks/useAsyncData";

import {
  deletePost,
  getPostDashboard,
  getPosts,
  updatePost,
} from "@/lib/api/endpoints/posts";
import { errorMessage } from "@/lib/errors";
import {
  filterPosts,
  statusChangePayload,
  type PostStatusFilter,
} from "@/lib/posts";
import { ui } from "@/lib/ui";

import type { Post } from "@/types/post";

import ChangeStatusDialog from "./_components/ChangeStatusDialog";
import AdminPostItem from "./_components/AdminPostItem";
import DeletePostDialog from "./_components/DeletePostDialog";
import PostFilters from "./_components/PostFilters";
import StatsTiles from "./_components/StatsTiles";

const fetchDashboard = () => Promise.all([getPosts(), getPostDashboard()]);

// painel: contadores, busca e lista de posts
export default function DashboardPage() {
  const { data, loading, error, retry, reload } = useAsyncData(
    fetchDashboard,
    "posts:dashboard",
  );
  const [posts, stats] = data ?? [[], null];

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<PostStatusFilter>("");

  const [toDelete, setToDelete] = useState<Post | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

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
      await reload();
    } catch (e) {
      setDeleteError(errorMessage(e));
    } finally {
      setDeleting(false);
    }
  }

  // troca de status pela lista (com confirmação)
  const [toToggle, setToToggle] = useState<Post | null>(null);
  const [toggling, setToggling] = useState(false);
  const [toggleError, setToggleError] = useState("");

  function askToggleStatus(post: Post) {
    setToggleError("");
    setToToggle(post);
  }

  async function confirmToggleStatus() {
    if (!toToggle) return;
    setToggling(true);
    setToggleError("");
    try {
      await updatePost(toToggle.post_id, statusChangePayload(toToggle));
      setToToggle(null);
      await reload();
    } catch (e) {
      setToggleError(errorMessage(e));
    } finally {
      setToggling(false);
    }
  }

  // fixar/desafixar pela lista
  const [pinningId, setPinningId] = useState<string | null>(null);
  const [pinError, setPinError] = useState("");

  async function togglePin(post: Post) {
    setPinningId(post.post_id);
    setPinError("");
    try {
      await updatePost(post.post_id, { is_fixed: !post.is_fixed });
      await reload();
    } catch (e) {
      setPinError(errorMessage(e));
    } finally {
      setPinningId(null);
    }
  }

  function clearFilters() {
    setQuery("");
    setStatusFilter("");
  }

  const filtered = filterPosts(posts, query, statusFilter);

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
      <StatsTiles stats={stats} />

      {posts.length > 0 && (
        <PostFilters
          query={query}
          onQueryChange={setQuery}
          status={statusFilter}
          onStatusChange={setStatusFilter}
          shown={filtered.length}
          total={posts.length}
        />
      )}

      <div className="mt-4">
        {pinError && <Alert className="mb-4">{pinError}</Alert>}

        {error && (
          <ErrorState
            title="Não foi possível carregar os posts."
            message={error}
            onRetry={retry}
          />
        )}

        {!error && loading && posts.length === 0 && (
          <ListSkeleton
            label="Carregando posts"
            lines={["h-4 w-24", "h-5 w-2/3", "h-4 w-1/2"]}
          />
        )}

        {!error && !loading && posts.length === 0 && (
          <EmptyState
            title="Nenhum post ainda"
            description="Crie o primeiro post para ele aparecer no blog."
          />
        )}

        {!error && posts.length > 0 && filtered.length === 0 && (
          <EmptyState
            description="Nenhum post encontrado com esses filtros."
            action={{ label: "Limpar filtros", onClick: clearFilters }}
          />
        )}

        {filtered.length > 0 && (
          <ul
            className={`${ui.panel} divide-y divide-slate-200 overflow-hidden`}
          >
            {filtered.map((post) => (
              <AdminPostItem
                key={post.post_id}
                post={post}
                busy={
                  pinningId === post.post_id ||
                  (toggling && toToggle?.post_id === post.post_id)
                }
                onDelete={() => askDelete(post)}
                onToggleStatus={() => askToggleStatus(post)}
                onTogglePin={() => togglePin(post)}
              />
            ))}
          </ul>
        )}
      </div>

      {toToggle && (
        <ChangeStatusDialog
          post={toToggle}
          busy={toggling}
          error={toggleError}
          onConfirm={confirmToggleStatus}
          onCancel={() => setToToggle(null)}
        />
      )}

      {toDelete && (
        <DeletePostDialog
          post={toDelete}
          busy={deleting}
          error={deleteError}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </AdminShell>
  );
}
