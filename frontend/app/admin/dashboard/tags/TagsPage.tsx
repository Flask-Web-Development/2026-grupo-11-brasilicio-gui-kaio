"use client";

import { useCallback, useEffect, useState } from "react";
import { BiSolidEdit, BiSolidTrash } from "react-icons/bi";

import AdminShell from "@/components/admin/AdminShell";

import {
  createTag,
  deleteTag,
  getTags,
  updateTag,
} from "@/lib/api/endpoints/tags";
import { errorMessage } from "@/lib/errors";
import { ui } from "@/lib/ui";

import type { Tag } from "@/types/tag";

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setTags(await getTags());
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

  async function handleCreate() {
    const value = name.trim();
    if (!value) return;
    setError("");
    setCreating(true);
    try {
      await createTag({ name: value });
      setName("");
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setCreating(false);
    }
  }

  function startEdit(tag: Tag) {
    setError("");
    setDeletingId(null);
    setEditingId(tag.tag_id);
    setEditName(tag.name);
  }

  async function saveEdit(tag: Tag) {
    const value = editName.trim();
    if (!value || value === tag.name) {
      setEditingId(null);
      return;
    }
    setError("");
    setBusyId(tag.tag_id);
    try {
      await updateTag(tag.tag_id, { name: value });
      setEditingId(null);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete(tag: Tag) {
    setError("");
    setBusyId(tag.tag_id);
    try {
      await deleteTag(tag.tag_id);
      setDeletingId(null);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusyId(null);
    }
  }

  const sorted = [...tags].sort((a, b) =>
    a.name.localeCompare(b.name, "pt-BR"),
  );

  return (
    <AdminShell
      active="tags"
      title="Tags"
      description="As tags classificam os posts e aparecem como filtro no blog."
    >
      <form
        className={`${ui.panel} flex flex-col gap-3 p-5 sm:flex-row sm:items-end`}
        onSubmit={(e) => {
          e.preventDefault();
          handleCreate();
        }}
      >
        <div className="flex-1">
          <label
            htmlFor="new-tag"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Nova tag
          </label>
          <input
            id="new-tag"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Eventos"
            className={ui.input}
          />
        </div>
        <button
          type="submit"
          disabled={creating || !name.trim()}
          className={ui.primaryBtn}
        >
          {creating ? "Criando..." : "Criar tag"}
        </button>
      </form>

      {error && (
        <p className="mt-4 rounded-2xl border border-red-200 bg-white p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-6">
        {loading && (
          <div
            className={`${ui.panel} animate-pulse space-y-3 p-5 motion-reduce:animate-none`}
            role="status"
            aria-label="Carregando tags"
          >
            <div className="h-5 w-1/3 rounded bg-slate-200" />
            <div className="h-5 w-1/2 rounded bg-slate-200" />
          </div>
        )}

        {!loading && tags.length === 0 && (
          <div className={`${ui.panel} p-8 text-center`}>
            <p className="text-lg font-bold text-green-950">
              Nenhuma tag cadastrada
            </p>
            <p className="mt-1 text-slate-600">
              Crie a primeira tag no campo acima.
            </p>
          </div>
        )}

        {tags.length > 0 && (
          <>
            <p className="mb-2 text-sm text-slate-500" aria-live="polite">
              {tags.length} {tags.length === 1 ? "tag" : "tags"}
            </p>
            <ul
              className={`${ui.panel} divide-y divide-slate-200 overflow-hidden`}
            >
              {sorted.map((t) => {
                const busy = busyId === t.tag_id;
                return (
                  <li key={t.tag_id} className="p-4 sm:px-5">
                    {editingId === t.tag_id ? (
                      <form
                        className="flex flex-col gap-2 sm:flex-row"
                        onSubmit={(e) => {
                          e.preventDefault();
                          saveEdit(t);
                        }}
                      >
                        <label htmlFor={`edit-${t.tag_id}`} className="sr-only">
                          Novo nome da tag
                        </label>
                        <input
                          id={`edit-${t.tag_id}`}
                          autoFocus
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className={ui.input}
                        />
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            disabled={busy}
                            className={ui.primaryBtn}
                          >
                            {busy ? "Salvando..." : "Salvar"}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setEditingId(null)}
                            className={ui.secondaryBtn}
                          >
                            Cancelar
                          </button>
                        </div>
                      </form>
                    ) : deletingId === t.tag_id ? (
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="font-semibold text-green-950">
                          Excluir a tag “{t.name}”?
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setDeletingId(null)}
                            className={ui.secondaryBtn}
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => confirmDelete(t)}
                            className={ui.dangerSolidBtn}
                          >
                            {busy ? "Excluindo..." : "Excluir"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-4">
                        <span className="min-w-0 truncate font-semibold text-green-950">
                          {t.name}
                        </span>
                        <div className="flex shrink-0 gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(t)}
                            className={ui.secondaryBtn}
                          >
                            <BiSolidEdit size={18} aria-hidden="true" />
                            Renomear
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setDeletingId(t.tag_id);
                            }}
                            className={ui.dangerBtn}
                          >
                            <BiSolidTrash size={18} aria-hidden="true" />
                            Excluir
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </AdminShell>
  );
}
