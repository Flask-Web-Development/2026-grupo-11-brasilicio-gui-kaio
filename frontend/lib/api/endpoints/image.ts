import { apiFetch } from "../client";
import type { Image, ImageCreate, ImageUpdate } from "@/types/image";

export const getImages = () => apiFetch<Image[]>("/images");

export const getImageById = (imageId: string) =>
  apiFetch<Image>(`/images/${encodeURIComponent(imageId)}`);

export const createImage = (payload: ImageCreate) =>
  apiFetch<Image>("/images", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateImage = (imageId: string, payload: ImageUpdate) =>
  apiFetch<Image>(`/images/${encodeURIComponent(imageId)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const uploadImage = (file: File) => {
  const body = new FormData();
  body.append("file", file);
  // apiFetch não põe Content-Type JSON quando o corpo é FormData
  return apiFetch<Image>("/images/upload", { method: "POST", body });
};

// O DELETE sem ?confirm=true não apaga: o backend responde 409 com usage_count
// (em quantos posts a imagem é usada). apiFetch descarta esse corpo, por isso
// aqui o fetch é direto.
export async function getImageUsageCount(imageId: string): Promise<number> {
  const response = await fetch(
    `/api/backend/images/${encodeURIComponent(imageId)}`,
    { method: "DELETE" },
  );
  const data = await response.json().catch(() => null);
  if (response.status === 409 && typeof data?.usage_count === "number") {
    return data.usage_count;
  }
  throw new Error(data?.error ?? "Não foi possível verificar o uso da imagem.");
}

export const deleteImage = (imageId: string, confirm = false) =>
  apiFetch<void>(
    `/images/${encodeURIComponent(imageId)}${confirm ? "?confirm=true" : ""}`,
    { method: "DELETE" },
  );
