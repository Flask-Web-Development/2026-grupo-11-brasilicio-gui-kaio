import { ApiError } from "@/lib/api/client";

// mensagem legível de qualquer erro capturado em try/catch
export function errorMessage(
  e: unknown,
  fallback = "Erro desconhecido",
): string {
  return e instanceof Error ? e.message : fallback;
}

// true quando o backend respondeu 404
export function isNotFoundError(e: unknown): boolean {
  return e instanceof ApiError && e.status === 404;
}
