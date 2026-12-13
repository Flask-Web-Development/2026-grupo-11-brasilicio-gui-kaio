import {
  useCallback,
  useEffect,
  useState,
  type SetStateAction,
} from "react";

import { readCache, writeCache } from "@/lib/cache";
import { errorMessage } from "@/lib/errors";

// Busca dados quando a tela abre (e de novo se fetcher mudar).
// fetcher precisa ser estável: uma função do módulo ou um useCallback.
//
// cacheKey (opcional): guarda a resposta em memória (lib/cache). Ao voltar
// para a tela, os dados aparecem na hora e são atualizados em segundo plano.
// A chave precisa mudar junto com o fetcher (ex.: `posts:public:${slug}`).
export function useAsyncData<T>(fetcher: () => Promise<T>, cacheKey?: string) {
  const cached = () => (cacheKey ? readCache<T>(cacheKey) : undefined);

  const [data, setDataState] = useState<T | null>(() => cached() ?? null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(() => cached() === undefined);
  const [attempt, setAttempt] = useState(0);

  // trocou a chave (ex.: outro post na mesma tela): mostra o que houver no cache dela
  const [currentKey, setCurrentKey] = useState(cacheKey);
  if (cacheKey !== currentKey) {
    const hit = cached();
    setCurrentKey(cacheKey);
    setDataState(hit ?? null);
    setLoading(hit === undefined);
    setError("");
  }

  useEffect(() => {
    // descarta a resposta se a tela fechar ou o fetcher mudar antes dela chegar
    let active = true;
    fetcher().then(
      (result) => {
        if (!active) return;
        // null (ex.: "não encontrado") não vai para o cache
        if (cacheKey && result != null) writeCache(cacheKey, result);
        setDataState(result);
        setError("");
        setLoading(false);
      },
      (e: unknown) => {
        if (!active) return;
        setError(errorMessage(e));
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, [fetcher, cacheKey, attempt]);

  // troca os dados na tela (ex.: depois de editar um item) e no cache
  const setData = useCallback(
    (value: SetStateAction<T | null>) => {
      setDataState((prev) => {
        const next =
          typeof value === "function"
            ? (value as (prev: T | null) => T | null)(prev)
            : value;
        if (cacheKey && next !== null) writeCache(cacheKey, next);
        return next;
      });
    },
    [cacheKey],
  );

  // "Tentar novamente": mostra o carregamento e busca de novo
  const retry = useCallback(() => {
    setError("");
    setLoading(true);
    setAttempt((n) => n + 1);
  }, []);

  // atualiza em segundo plano (depois de criar, editar ou apagar); aceita await
  const reload = useCallback(async () => {
    try {
      const result = await fetcher();
      if (cacheKey && result != null) writeCache(cacheKey, result);
      setDataState(result);
      setError("");
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [fetcher, cacheKey]);

  return { data, setData, error, loading, retry, reload };
}

// Como usar: o fetcher precisa ser estável. Se você escrever uma função nova dentro
// do componente sem useCallback, ela muda a cada renderização e o hook busca os dados em loop.

// sem parâmetros: função do próprio módulo (fora do componente)
// const fetchDashboard = () => Promise.all([getPosts(), getPostDashboard()]);
// const { data } = useAsyncData(fetchDashboard, "posts:dashboard");

// com parâmetro: useCallback dentro do componente
// const fetchPost = useCallback(() => getPost(PostId), [PostId]);
