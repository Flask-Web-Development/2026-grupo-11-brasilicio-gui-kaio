// Cache em memória do que já foi buscado nesta aba (useAsyncData com chave e
// a 1ª página do blog). Serve para voltar a uma tela e ver os dados na hora,
// enquanto a versão nova é buscada por trás. Some ao recarregar a página.
//
// Qualquer alteração (POST/PUT/DELETE, inclusive login e logout) limpa tudo
// (lib/api/client), porque uma mudança pode aparecer em várias telas.

const MAX_ENTRIES = 50; // ex.: várias buscas no blog; descarta as mais antigas

const store = new Map<string, unknown>();

// no servidor não há cache: cada visitante tem o seu, no navegador
const isBrowser = () => typeof window !== "undefined";

export function readCache<T>(key: string): T | undefined {
  return isBrowser() ? (store.get(key) as T | undefined) : undefined;
}

export function writeCache(key: string, value: unknown): void {
  if (!isBrowser()) return;
  store.delete(key); // volta para o fim da fila (mais recente)
  store.set(key, value);
  if (store.size > MAX_ENTRIES) {
    const oldest = store.keys().next().value;
    if (oldest !== undefined) store.delete(oldest);
  }
}

export function clearCache(): void {
  store.clear();
}
