"use client";

import { useCallback } from "react";
import { notFound } from "next/navigation";

import DetailLayout from "@/components/layout/DetailLayout";
import PageShell from "@/components/layout/PageShell";
import DetailError from "@/components/ui/DetailError";
import DetailSkeleton from "@/components/ui/DetailSkeleton";

import { useAsyncData } from "@/hooks/useAsyncData";

import { getPublicPost } from "@/lib/api/endpoints/posts";
import { coverCrop } from "@/lib/cover";
import { isNotFoundError } from "@/lib/errors";

import PostContent from "./_components/PostContent";
import PostCover from "./_components/PostCover";
import PostFooter from "./_components/PostFooter";
import PostHero from "./_components/PostHero";
import PostMeta from "./_components/PostMeta";

// post público do blog, aberto pelo slug da URL
export default function PostPage({ slug }: { slug: string }) {
  // 404 não é erro de tela: vira null e mostra a página "não encontrado"
  const fetchPost = useCallback(
    () =>
      getPublicPost(slug).catch((e) => {
        if (isNotFoundError(e)) return null;
        throw e;
      }),
    [slug],
  );
  const { data: post, loading, error, retry } = useAsyncData(
    fetchPost,
    `posts:public:${slug}`,
  );

  if (!slug || (!loading && !error && post === null)) notFound();

  if (error) {
    return (
      <DetailError
        title="Não foi possível abrir esta publicação."
        message={error}
        onRetry={retry}
        backHref="/blog"
        backLabel="Voltar para publicações"
      />
    );
  }

  if (!post) {
    return (
      <DetailSkeleton
        label="Carregando publicação"
        heroLines={[
          "h-9 w-48 rounded-full",
          "mt-5 h-7 w-full max-w-2xl rounded sm:h-9",
          "mt-3 h-4 w-full max-w-xl rounded",
        ]}
        bodyLines={["w-full", "w-full", "w-5/6", "w-2/3"]}
      />
    );
  }

  return (
    <PageShell>
      <PostHero
        title={post.title}
        subtitle={post.subtitle}
        isFixed={post.is_fixed}
      />

      <DetailLayout
        wide
        asideLabel="Informações da publicação"
        aside={<PostMeta post={post} />}
      >
        <article className="rounded-2xl border border-slate-300 bg-white p-6">
          {post.thumbnail_url && (
            <PostCover
              src={post.thumbnail_url}
              alt={post.thumbnail_alt}
              crop={coverCrop(post)}
            />
          )}

          {/* HTML do TipTap, sanitizado dentro do PostContent */}
          <PostContent html={post.content} />

          <PostFooter />
        </article>
      </DetailLayout>
    </PageShell>
  );
}
