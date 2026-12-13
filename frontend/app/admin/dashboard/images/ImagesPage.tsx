"use client";

import { useState } from "react";

import AdminShell from "@/components/admin/AdminShell";
import Alert from "@/components/ui/Alert";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";

import { useAsyncData } from "@/hooks/useAsyncData";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { useImageUpload } from "@/hooks/useImageUpload";

import {
  deleteImage,
  getImageUsageCount,
  getImages,
} from "@/lib/api/endpoints/image";
import { errorMessage } from "@/lib/errors";
import { onlyUploaded } from "@/lib/images";
import { pickImageFile } from "@/lib/imageUpload";

import type { Image } from "@/types/image";

import DeleteImageDialog, {
  type DeleteImageTarget,
} from "./_components/DeleteImageDialog";
import ImageCard from "./_components/ImageCard";
import ImageGridSkeleton from "./_components/ImageGridSkeleton";
import UploadPanel from "./_components/UploadPanel";

const fetchUploaded = () => getImages().then(onlyUploaded);

// galeria: enviar, copiar o endereço e apagar imagens
export default function ImagesPage() {
  const {
    data: images,
    setData: setImages,
    error: loadError,
    retry,
  } = useAsyncData(fetchUploaded, "images:uploaded");

  // erro de ações (copiar endereço, verificar uso); o de carregamento vem do hook
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const { copiedId, copy } = useCopyToClipboard();

  const upload = useImageUpload();
  const [notice, setNotice] = useState("");

  const [toDelete, setToDelete] = useState<DeleteImageTarget | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function handleUpload() {
    upload.setError("");
    setNotice("");

    const file = await pickImageFile();
    if (!file) return;

    const image = await upload.upload(file);
    if (!image) return;
    setImages((prev) => [image, ...(prev ?? [])]);
    setNotice("Imagem enviada para a galeria.");
  }

  async function copyPath(image: Image) {
    setError("");
    if (!(await copy(image.image_id, image.path))) {
      setError(
        "Não foi possível copiar sozinho. Clique no endereço para selecioná-lo e copie manualmente.",
      );
    }
  }

  // primeiro descobre em quantos posts a imagem é usada, depois pede confirmação
  async function askRemove(image: Image) {
    const opener = document.activeElement as HTMLElement | null;
    setError("");
    setBusyId(image.image_id);
    try {
      const count = await getImageUsageCount(image.image_id);
      setDeleteError("");
      setToDelete({ image, count, opener });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusyId("");
    }
  }

  async function confirmRemove() {
    if (!toDelete) return;
    const id = toDelete.image.image_id;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteImage(id, true);
      setImages((prev) =>
        prev ? prev.filter((i) => i.image_id !== id) : prev,
      );
      setToDelete(null);
    } catch (e) {
      setDeleteError(errorMessage(e));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AdminShell
      active="images"
      title="Galeria de imagens"
      description="Copie o endereço para usar no editor (botão de imagem por URL) ou no campo de capa."
    >
      <UploadPanel
        uploading={upload.uploading}
        disabled={images === null || upload.uploading}
        error={upload.error}
        notice={notice}
        onUpload={handleUpload}
      />

      <p role="status" className="sr-only">
        {copiedId ? "Endereço copiado" : ""}
      </p>

      {error && <Alert className="mb-4">{error}</Alert>}

      {loadError && images === null && (
        <ErrorState
          title="Não foi possível carregar a galeria."
          message={loadError}
          onRetry={retry}
          className="mb-4"
        />
      )}

      {images === null && !loadError && <ImageGridSkeleton />}

      {images?.length === 0 && (
        <EmptyState
          title="Nenhuma imagem enviada"
          description="Envie a primeira imagem pelo botão acima."
        />
      )}

      {images && images.length > 0 && (
        <>
          <p className="mb-3 text-sm text-slate-500" aria-live="polite">
            {images.length} {images.length === 1 ? "imagem" : "imagens"}
          </p>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {images.map((image) => (
              <ImageCard
                key={image.image_id}
                image={image}
                copied={copiedId === image.image_id}
                checking={busyId === image.image_id}
                onCopy={() => copyPath(image)}
                onRemove={() => askRemove(image)}
              />
            ))}
          </ul>
        </>
      )}

      {toDelete && (
        <DeleteImageDialog
          target={toDelete}
          busy={deleting}
          error={deleteError}
          onConfirm={confirmRemove}
          onCancel={() => setToDelete(null)}
        />
      )}
    </AdminShell>
  );
}
