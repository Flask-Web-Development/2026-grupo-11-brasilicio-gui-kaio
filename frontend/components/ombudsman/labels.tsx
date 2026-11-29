const TYPE_LABELS: Record<string, string> = {
  SUGESTAO: "Sugestão",
  RECLAMACAO: "Reclamação",
  DUVIDA: "Dúvida",
  DENUNCIA: "Denúncia",
  OUTRO: "Outro",
};

const STATUS_LABELS: Record<string, string> = {
  PENDENTE: "Aguardando resposta",
  RESPONDIDO: "Respondida",
  FECHADO: "Fechada",
};

const STATUS_TONES: Record<string, string> = {
  PENDENTE: "bg-amber-100 text-amber-800",
  RESPONDIDO: "bg-green-100 text-green-800",
  FECHADO: "bg-slate-100 text-slate-600",
};

// "EM_ANALISE" -> "Em analise" (fallback para valores que não estão nos mapas)
const prettify = (value: string) => {
  const text = value.replace(/_/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const typeLabel = (value: unknown) =>
  TYPE_LABELS[String(value)] ?? prettify(String(value));

export const statusLabel = (value: unknown) =>
  STATUS_LABELS[String(value)] ?? prettify(String(value));

export const statusTone = (value: unknown) =>
  STATUS_TONES[String(value)] ?? "bg-slate-100 text-slate-600";