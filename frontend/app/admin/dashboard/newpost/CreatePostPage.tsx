"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import PostForm, {
  toPayload,
  type PostFormValues,
} from "@/components/admin/PostForm";
import { createPost } from "@/lib/api/endpoints/posts";
import { getTagsByUse } from "@/lib/api/endpoints/tags";
import type { Tag } from "@/types/tag";

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : "Erro desconhecido";

export default function CreatePostPage() {
  const router = useRouter();

  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [tagsLoading, setTagsLoading] = useState(true);
  const [tagsError, setTagsError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getTagsByUse(0)
      .then(setAllTags)
      .catch((e) => setTagsError(errorMessage(e)))
      .finally(() => setTagsLoading(false));
  }, []);

  async function handleSubmit(values: PostFormValues) {
    setError("");
    setSaving(true);
    try {
      await createPost(toPayload(values));
      router.push("/admin/dashboard");
    } catch (e) {
      // ex.: "Slug already in use" se o slug já existir
      setError(errorMessage(e));
      setSaving(false);
    }
  }

  return (
    <PostForm
      mode="create"
      allTags={allTags}
      tagsLoading={tagsLoading}
      tagsError={tagsError}
      saving={saving}
      error={error}
      onSubmit={handleSubmit}
    />
  );
}
