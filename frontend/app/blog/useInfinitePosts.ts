import { useCallback, useEffect, useRef, useState } from "react";

import { getPublicPosts } from "@/lib/api/endpoints/posts";
import { readCache, writeCache } from "@/lib/cache";
import { errorMessage } from "@/lib/errors";

import type { PostPage, PostSummary } from "@/types/post";

const POSTS_PER_PAGE = 9;

// 1ª página de cada busca fica em cache (lib/cache): ao voltar para o blog a
// lista aparece na hora e é atualizada por trás; as seguintes vêm pelo scroll
const firstPageKey = (searchKey: string) => `posts:blog:${searchKey}`;

// Lista do blog com scroll infinito: busca a página 1 sempre que o termo ou a
// tag mudam, e a próxima página quando o "sentinela" (fim da lista) aparece na tela.
export function useInfinitePosts(q: string, tagId: string) {
  const searchKey = JSON.stringify([q, tagId]);
  const cachedFirstPage = () => readCache<PostPage>(firstPageKey(searchKey));

  const [posts, setPosts] = useState<PostSummary[]>(
    () => cachedFirstPage()?.items ?? [],
  );
  const [total, setTotal] = useState<number | null>(
    () => cachedFirstPage()?.total ?? null,
  );
  const [isLoading, setIsLoading] = useState(() => !cachedFirstPage());
  const [hasMore, setHasMore] = useState(
    () => cachedFirstPage()?.has_next ?? true,
  );
  const [error, setError] = useState("");

  // elemento no fim da lista: quando fica visível, carrega mais
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // controle da paginação em refs: o IntersectionObserver nunca lê valor velho
  const loadingRef = useRef(false);
  const hasNextRef = useRef(false);
  const failedRef = useRef(false);
  const nextPageRef = useRef(1); // a API começa na página 1
  const requestRef = useRef(0); // descarta respostas de buscas antigas

  // nova busca: troca a lista na hora (pelo cache, ou vazia), sem esperar a resposta
  const [currentKey, setCurrentKey] = useState(searchKey);
  if (searchKey !== currentKey) {
    const hit = cachedFirstPage();
    setCurrentKey(searchKey);
    setPosts(hit?.items ?? []);
    setTotal(hit?.total ?? null);
    setHasMore(hit?.has_next ?? true);
    setIsLoading(!hit);
    setError("");
  }

  // busca uma página; o estado só muda quando a resposta chega
  const request = useCallback(
    (page: number, reset: boolean) => {
      const id = ++requestRef.current;
      loadingRef.current = true;
      failedRef.current = false;

      getPublicPosts({ page, per_page: POSTS_PER_PAGE, q, tag_id: tagId })
        .then((data) => {
          if (id !== requestRef.current) return;
          if (page === 1) writeCache(firstPageKey(JSON.stringify([q, tagId])), data);
          setPosts((prev) => (reset ? data.items : [...prev, ...data.items]));
          setTotal(data.total);
          setHasMore(data.has_next);
          hasNextRef.current = data.has_next;
          nextPageRef.current = data.page + 1;
        })
        .catch((e: unknown) => {
          if (id !== requestRef.current) return;
          failedRef.current = true;
          setError(errorMessage(e));
        })
        .finally(() => {
          if (id !== requestRef.current) return;
          loadingRef.current = false;
          setIsLoading(false);
        });
    },
    [q, tagId],
  );

  // página 1 ao abrir e sempre que o termo ou a tag mudam
  useEffect(() => {
    hasNextRef.current = false; // segura o scroll infinito durante a nova busca
    request(1, true);
  }, [request]);

  // próxima página (não faz nada se já estiver carregando, se acabou ou se falhou)
  const loadMore = useCallback(() => {
    if (loadingRef.current || !hasNextRef.current || failedRef.current) return;
    setIsLoading(true);
    setError("");
    request(nextPageRef.current, false);
  }, [request]);

  // scroll infinito (recriar ao mudar posts.length reavalia se o sentinela ainda está visível)
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { root: null, rootMargin: "300px", threshold: 0 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore, posts.length]);

  // "Tentar novamente": refaz a busca do zero se nada carregou, senão a próxima página
  function retry() {
    setIsLoading(true);
    setError("");
    if (posts.length === 0) {
      hasNextRef.current = false;
      request(1, true);
    } else {
      request(nextPageRef.current, false);
    }
  }

  return { posts, total, isLoading, hasMore, error, retry, sentinelRef };
}
