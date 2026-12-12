import { useCallback, useEffect, useState } from "react";

import { errorMessage } from "@/lib/errors";

// Busca dados quando a tela abre (e de novo se fetcher mudar).
// fetcher precisa ser estável: uma função do módulo ou um useCallback.
export function useAsyncData<T>(fetcher: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // descarta a resposta se a tela fechar ou o fetcher mudar antes dela chegar
    let active = true;
    fetcher().then(
      (result) => {
        if (!active) return;
        setData(result);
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
  }, [fetcher, attempt]);

  // "Tentar novamente": mostra o carregamento e busca de novo
  const retry = useCallback(() => {
    setError("");
    setLoading(true);
    setAttempt((n) => n + 1);
  }, []);

  // atualiza em segundo plano (depois de criar, editar ou apagar); aceita await
  const reload = useCallback(async () => {
    try {
      setData(await fetcher());
      setError("");
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [fetcher]);

  return { data, setData, error, loading, retry, reload };
}

// Como usar: o fetcher precisa ser estável. Se você escrever uma função nova dentro
// do componente sem useCallback, ela muda a cada renderização e o hook busca os dados em loop.

// sem parâmetros: função do próprio módulo (fora do componente)
// const fetchDashboard = () => Promise.all([getPosts(), getPostDashboard()]);

// com parâmetro: useCallback dentro do componente
// const fetchPost = useCallback(() => getPost(PostId), [PostId]);
