const LOCALE = "pt-BR";

// "dd/mm/aaaa"
export const formatShortDate = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString(LOCALE) : null;

// "dd de mês de aaaa"
export const formatLongDate = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleDateString(LOCALE, {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

// "dd/mm/aaaa, hh:mm"
export const formatDateTime = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleString(LOCALE, {
        dateStyle: "short",
        timeStyle: "short",
      })
    : null;

// para ordenar por data; sem data = 0 (vai para o fim/início)
export const toTimestamp = (iso: string | null | undefined) =>
  iso ? Date.parse(iso) : 0;

// "EM_ANALISE" -> "Em analise" (fallback para valores de enum sem rótulo)
export const humanize = (value: string) => {
  const text = value.replace(/_/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};
