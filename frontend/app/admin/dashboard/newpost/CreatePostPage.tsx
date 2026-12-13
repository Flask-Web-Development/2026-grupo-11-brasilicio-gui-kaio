"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import PostForm from "@/components/admin/post-form/PostForm";
import {
  toPayload,
  type PostFormValues,
} from "@/components/admin/post-form/values";

import { useAsyncData } from "@/hooks/useAsyncData";

import { createPost } from "@/lib/api/endpoints/posts";
import { getTagsByUse } from "@/lib/api/endpoints/tags";
import { errorMessage } from "@/lib/errors";

const fetchAllTags = () => getTagsByUse(0);

export default function CreatePostPage() {
  const router = useRouter();

  const {
    data: allTags,
    loading: tagsLoading,
    error: tagsError,
  } = useAsyncData(fetchAllTags, "tags:by-use");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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
      allTags={allTags ?? []}
      tagsLoading={tagsLoading}
      tagsError={tagsError}
      saving={saving}
      error={error}
      onSubmitAction={handleSubmit}
    />
  );
}
