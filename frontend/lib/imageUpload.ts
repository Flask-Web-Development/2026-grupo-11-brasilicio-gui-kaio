import { uploadImage } from "@/lib/api/endpoints/image";

// Mesmas regras do backend (backend/routes/image_route.py): validar aqui só
// evita mandar um arquivo que seria recusado; o backend valida de novo.
export const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/gif";
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

// imagens enviadas por upload ficam com este path (servidas pelo proxy)
export const UPLOADED_IMAGE_PREFIX = "/api/backend/images/";

// abre o seletor de arquivos do navegador; null se a pessoa cancelar
export function pickImageFile(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ACCEPTED_IMAGE_TYPES;
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.oncancel = () => resolve(null);
    input.click();
  });
}

// lança um Error com mensagem em português se o arquivo não for aceito
export function validateImageFile(file: File): void {
  if (!ACCEPTED_IMAGE_TYPES.split(",").includes(file.type))
    throw new Error("Use uma imagem JPEG, PNG, WebP ou GIF.");

  if (file.size > MAX_IMAGE_BYTES)
    throw new Error("A imagem precisa ter no máximo 4 MB.");
}

// valida, envia e devolve o path da imagem (para usar como src ou capa)
export async function uploadImageFile(file: File): Promise<string> {
  validateImageFile(file);
  const image = await uploadImage(file);
  return image.path;
}

// URL http(s) completa ou path de imagem enviada; null se for inválido
export function parseImageSrc(value: string): string | null {
  const src = value.trim();
  if (src.startsWith(UPLOADED_IMAGE_PREFIX)) return src;
  try {
    const url = new URL(src);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
