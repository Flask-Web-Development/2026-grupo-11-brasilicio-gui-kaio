import { useEffect, useState } from "react";

// Busca enquanto digita: `search` é o texto do campo e `query` o termo aplicado,
// que acompanha o texto depois de `delayMs` sem digitar (ou na hora, com applyNow).
export function useDebouncedSearch(delayMs = 400) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), delayMs);
    return () => clearTimeout(timer);
  }, [search, delayMs]);

  // Enter no campo: aplica sem esperar
  const applyNow = () => setQuery(search.trim());

  // "Limpar filtros": zera o campo e o termo ao mesmo tempo
  const clear = () => {
    setSearch("");
    setQuery("");
  };

  return { search, setSearch, query, applyNow, clear };
}
