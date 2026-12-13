import { useState } from "react";

import { uploadImage } from "@/lib/api/endpoints/image";
import { errorMessage } from "@/lib/errors";
import { validateImageFile } from "@/lib/imageUpload";

import type { Image } from "@/types/image";

// Envia uma imagem (valida tipo e tamanho antes), com estado de "enviando" e
// mensagem de erro.
export function useImageUpload() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  // devolve a imagem salva, ou null se o envio falhar
  async function upload(file: File): Promise<Image | null> {
    setError("");
    setUploading(true);
    try {
      validateImageFile(file);
      return await uploadImage(file);
    } catch (e) {
      const message = errorMessage(e, "Falha ao enviar a imagem.");
      setError(message);
      return null;
    } finally {
      setUploading(false);
    }
  }

  return { uploading, error, setError, upload };
}
