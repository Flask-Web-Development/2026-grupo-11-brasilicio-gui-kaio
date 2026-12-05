"use client";

// Galeria de imagens: lista tudo da tabela Image (uploads e URLs externas usadas como capa), mostra o endereço para usar no editor/capa e permite apagar.
// Sem estilo de propósito
// TODO:
// KAIO. MELHORA ESSA TELA PFV

import { useEffect, useState } from "react";

import AdminShell from "@/components/admin/AdminShell";
import {
  deleteImage,
  getImageUsageCount,
  getImages,
} from "@/lib/api/endpoints/image";
import type { Image } from "@/types/image";

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : "Erro desconhecido";

export default function ImagesPage() {
  const [images, setImages] = useState<Image[] | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    getImages()
      .then(setImages)
      .catch((e) => setError(errorMessage(e)));
  }, []);

  async function remove(image: Image) {
    setError("");
    setBusyId(image.image_id);
    try {
      const count = await getImageUsageCount(image.image_id);
      const ok = window.confirm(
        `Esta imagem é usada em ${count} post(s).\n` +
          (count > 0 ? "Se apagar, ela some desses posts.\n" : "") +
          "Deseja realmente apagar a imagem?",
      );
      if (!ok) return;
      await deleteImage(image.image_id, true);
      setImages((prev) =>
        prev ? prev.filter((i) => i.image_id !== image.image_id) : prev,
      );
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusyId("");
    }
  }

  return (
    <AdminShell
      active="images"
      title="Galeria de imagens"
      description="Copie o endereço para usar no editor (botão de imagem por URL) ou no campo de capa."
    >
      {error && <p role="alert">{error}</p>}

      {images === null && !error && <p>Carregando imagens...</p>}

      {images?.length === 0 && <p>Nenhuma imagem cadastrada.</p>}

      {images && images.length > 0 && (
        <ul>
          {images.map((image) => (
            <li key={image.image_id}>
              <img src={image.path} alt="" width={160} loading="lazy" />
              <p>
                <label>
                  Endereço:{" "}
                  <input
                    readOnly
                    value={image.path}
                    size={60}
                    onFocus={(e) => e.currentTarget.select()}
                  />
                </label>{" "}
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(image.path)}
                >
                  Copiar
                </button>{" "}
                <button
                  type="button"
                  disabled={busyId === image.image_id}
                  onClick={() => remove(image)}
                >
                  {busyId === image.image_id ? "Aguarde..." : "Apagar"}
                </button>
              </p>
              <hr />
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
