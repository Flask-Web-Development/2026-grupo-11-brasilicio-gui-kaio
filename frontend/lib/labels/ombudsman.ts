import { humanize } from "@/lib/format";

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

export const typeLabel = (value: unknown) =>
  TYPE_LABELS[String(value)] ?? humanize(String(value));

export const statusLabel = (value: unknown) =>
  STATUS_LABELS[String(value)] ?? humanize(String(value));

export const statusTone = (value: unknown) =>
  STATUS_TONES[String(value)] ?? "bg-slate-100 text-slate-600";
