"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { ui } from "@/components/admin/AdminShell";
import PostForm, {
  PostFormSkeleton,
  formShell,
  toPayload,
  type PostFormValues,
} from "@/components/admin/PostForm";
import { getPost, updatePost } from "@/lib/api/endpoints/posts";
import { getTagsByUse } from "@/lib/api/endpoints/tags";
import type { Tag } from "@/types/tag";

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : "Erro desconhecido";

type Loaded = {
  initial: PostFormValues;
  allTags: Tag[];
  tagsFailed: boolean;
  deleted: boolean;
};

export default function EditPostPage({ PostId }: { PostId: string }) {
  const router = useRouter();

  const [data, setData] = useState<Loaded | null>(null);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!PostId) return;
    let cancelled = false;

    // se as tags falharem, o post ainda abre e mostra só as tags que ele já tem
    Promise.all([getPost(PostId), getTagsByUse(0).catch(() => null)])
      .then(([post, tags]) => {
        if (cancelled) return;
        setData({
          initial: {
            title: post.title,
            slug: post.slug,
            subtitle: post.subtitle ?? "",
            content: post.content,
            status: post.status,
            isFixed: post.is_fixed,
            tags: post.tags.map((t) => t.tag_id),
            thumbnailUrl: post.thumbnail_url ?? "",
            thumbnailAlt: post.thumbnail_alt ?? "",
          },
          allTags: tags ?? post.tags,
          tagsFailed: tags === null,
          deleted: post.deleted_at !== null,
        });
      })
      .catch((e) => {
        if (!cancelled) setLoadError(errorMessage(e));
      });

    return () => {
      cancelled = true;
    };
  }, [PostId, attempt]);

  function retry() {
    setLoadError("");
    setAttempt((n) => n + 1);
  }

  async function handleSubmit(values: PostFormValues) {
    setError("");
    setSaving(true);
    try {
      await updatePost(PostId, toPayload(values));
      router.push("/admin/dashboard");
    } catch (e) {
      setError(errorMessage(e));
      setSaving(false);
    }
  }

  if (loadError) {
    return (
      <div className={formShell}>
        <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
          <div className="flex flex-col items-start gap-4 rounded-2xl border border-red-200 bg-white p-6">
            <p className="text-xl font-bold text-green-950">
              Não foi possível abrir este post.
            </p>
            <p className="text-sm text-red-700">{loadError}</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={retry} className={ui.secondaryBtn}>
                Tentar novamente
              </button>
              <Link href="/admin/dashboard" className={ui.secondaryBtn}>
                Voltar para posts
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return <PostFormSkeleton />;

  return (
    <PostForm
      key={PostId}
      mode="edit"
      initial={data.initial}
      allTags={data.allTags}
      tagsError={
        data.tagsFailed
          ? "Não foi possível carregar todas as tags. Só as atuais do post aparecem."
          : ""
      }
      locked={data.deleted}
      saving={saving}
      error={error}
      onSubmit={handleSubmit}
    />
  );
}
