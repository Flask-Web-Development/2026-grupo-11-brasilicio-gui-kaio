"use client";

import { useRouter } from "next/navigation";

import { useCallback, useState } from "react";

import PostForm, {
  formShell,
  toPayload,
  type PostFormValues,
} from "@/components/admin/PostForm";
import ErrorState from "@/components/ui/ErrorState";
import DetailSkeleton from "@/components/ui/DetailSkeleton";

import { useAsyncData } from "@/hooks/useAsyncData";

import { getPost, updatePost } from "@/lib/api/endpoints/posts";
import { getTagsByUse } from "@/lib/api/endpoints/tags";
import { errorMessage } from "@/lib/errors";

import type { Tag } from "@/types/tag";

type Loaded = {
  initial: PostFormValues;
  allTags: Tag[];
  tagsFailed: boolean;
  deleted: boolean;
};

export default function EditPostPage({ PostId }: { PostId: string }) {
  const router = useRouter();

  // se as tags falharem, o post ainda abre e mostra só as tags que ele já tem
  const fetchPost = useCallback(
    (): Promise<Loaded> =>
      Promise.all([getPost(PostId), getTagsByUse(0).catch(() => null)]).then(
        ([post, tags]) => ({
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
        }),
      ),
    [PostId],
  );
  const { data, error: loadError, retry } = useAsyncData(fetchPost);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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
          <ErrorState
            title="Não foi possível abrir este post."
            message={loadError}
            onRetry={retry}
            backHref="/admin/dashboard"
            backLabel="Voltar para posts"
          />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <DetailSkeleton
        label="Carregando post"
        className={formShell}
        heroLines={[
          "h-9 w-48 rounded-full",
          "mt-5 h-9 w-full max-w-2xl rounded",
          "mt-4 h-5 w-full max-w-xl rounded",
        ]}
        bodyLines={["w-full", "w-full", "w-2/3"]}
      />
    );
  }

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
      onSubmitAction={handleSubmit}
    />
  );
}
