"use client";

import { useState } from "react";

import PageShell from "@/components/layout/PageShell";

import { useAsyncData } from "@/hooks/useAsyncData";
import { useDebouncedSearch } from "@/hooks/useDebouncedSearch";

import { getTagsByUse } from "@/lib/api/endpoints/tags";

import BlogSidebar from "./_components/BlogSidebar";
import FeedStatus from "./_components/FeedStatus";
import PostCard from "./_components/PostCard";
import { useInfinitePosts } from "./useInfinitePosts";

const SEARCH_DEBOUNCE_MS = 400;

// tags mais usadas, para o filtro (se falhar, o filtro só não aparece)
const fetchTopTags = () => getTagsByUse(10);

// blog: busca, filtro por tag e lista com scroll infinito
export default function BlogPage() {
  const tags = useAsyncData(fetchTopTags, "tags:top").data ?? [];
  const { search, setSearch, query, applyNow, clear } =
    useDebouncedSearch(SEARCH_DEBOUNCE_MS);
  const [tagId, setTagId] = useState("");

  const { posts, total, isLoading, hasMore, error, retry, sentinelRef } =
    useInfinitePosts(query, tagId);

  function clearFilters() {
    clear();
    setTagId("");
  }

  return (
    <PageShell className="flex flex-col">
      <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[17rem_1fr] lg:gap-8 lg:py-12">
        <BlogSidebar
          search={search}
          onSearchChange={setSearch}
          onSearchSubmit={applyNow}
          tags={tags}
          tagId={tagId}
          // clicar de novo na tag escolhida volta para "Todas"
          onTagChange={(id) => setTagId(id === tagId ? "" : id)}
          shown={posts.length}
          total={total}
        />

        <div className="min-w-0">
          {posts.length > 0 && (
            <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-300 bg-white">
              {posts.map((post) => (
                <li key={post.post_id}>
                  <PostCard post={post} activeTagId={tagId} />
                </li>
              ))}
            </ul>
          )}

          <FeedStatus
            count={posts.length}
            isLoading={isLoading}
            error={error}
            hasMore={hasMore}
            hasFilters={query !== "" || tagId !== ""}
            onRetry={retry}
            onClearFilters={clearFilters}
          />
        </div>
      </div>

      <div ref={sentinelRef} className="h-10 w-full" />
    </PageShell>
  );
}
