"use client";

import { useCallback, useEffect, useState, useRef } from "react";

import AdminShell, { ui } from "@/components/admin/AdminShell";
import {
  deleteImage,
  getImageUsageCount,
  getImages,
  uploadImage,
} from "@/lib/api/endpoints/image";
import {
  UPLOADED_IMAGE_PREFIX,
  pickImageFile,
  validateImageFile,
} from "@/lib/imageUpload";
import type { Image } from "@/types/image";

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : "Erro desconhecido";

// "https://site.com/pasta/foto%20um.png?x=1" -> "foto um.png"
// Imagens enviadas não guardam o nome original (o path termina em ".../content").
const fileName = (path: string) => {
  if (path.startsWith(UPLOADED_IMAGE_PREFIX)) return "Imagem enviada";
  const last = path.split("?")[0].split("/").filter(Boolean).pop() ?? path;
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
};

// A galeria mostra só imagens enviadas por upload. Imagens externas (URL colada
// na capa ou no editor) não pertencem ao sistema: apagar o registro delas não
// tira a imagem dos posts, então não faz sentido gerenciá-las aqui.
const onlyUploaded = (list: Image[]) =>
  list.filter((image) => image.path.startsWith(UPLOADED_IMAGE_PREFIX));

function Thumb({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex aspect-video w-full items-center justify-center overflow-hidden bg-slate-100">
      {failed ? (
        <span className="px-3 text-center text-sm text-slate-500">
          Imagem indisponível
        </span>
      ) : (
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      )}
    </div>
  );
}

export default function ImagesPage() {
  const [images, setImages] = useState<Image[] | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [copiedId, setCopiedId] = useState("");
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [uploading, setUploading] = useState(false);
  const [addError, setAddError] = useState("");
  const [notice, setNotice] = useState("");

  const [toDelete, setToDelete] = useState<{
    image: Image;
    count: number;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  // botão que abriu o modal: recebe o foco de volta quando ele fecha
  const deleteOpener = useRef<HTMLElement | null>(null);
  const modalOpen = toDelete !== null;

  const canAdd = images !== null && !uploading;

  const load = useCallback(async () => {
    setError("");
    try {
      setImages(onlyUploaded(await getImages()));
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  // carga inicial: só chama setState depois da resposta (regra react-hooks);
  // o load() acima fica para o botão "Tentar novamente"
  useEffect(() => {
    getImages()
      .then((list) => setImages(onlyUploaded(list)))
      .catch((e) => setError(errorMessage(e)));
  }, []);

  // limpa o timer do "Copiado" ao sair da página
  useEffect(
    () => () => {
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
    },
    [],
  );

  // modal aberto: trava a rolagem do fundo; ao fechar, devolve o foco
  useEffect(() => {
    if (!modalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      deleteOpener.current?.focus();
    };
  }, [modalOpen]);

  // Esc fecha o modal de exclusão
  useEffect(() => {
    if (!toDelete) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !deleting) setToDelete(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toDelete, deleting]);

  async function handleUpload() {
    setAddError("");
    setNotice("");

    const file = await pickImageFile();
    if (!file) return;

    setUploading(true);
    try {
      validateImageFile(file);
      const image = await uploadImage(file);
      setImages((prev) => [image, ...(prev ?? [])]);
      setNotice("Imagem enviada para a galeria.");
    } catch (e) {
      setAddError(errorMessage(e));
    } finally {
      setUploading(false);
    }
  }

  async function copy(image: Image) {
    setError("");
    try {
      if (!navigator.clipboard) throw new Error("Clipboard indisponível");
      await navigator.clipboard.writeText(image.path);
      setCopiedId(image.image_id);
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => setCopiedId(""), 2000);
    } catch {
      setError(
        "Não foi possível copiar sozinho. Clique no endereço para selecioná-lo e copie manualmente.",
      );
    }
  }

  // primeiro descobre em quantos posts a imagem é usada, depois pede confirmação
  async function askRemove(image: Image) {
    deleteOpener.current = document.activeElement as HTMLElement | null;
    setError("");
    setBusyId(image.image_id);
    try {
      const count = await getImageUsageCount(image.image_id);
      setDeleteError("");
      setToDelete({ image, count });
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
      <section className={`${ui.panel} mb-6 p-5 sm:p-6`}>
        <h2 className="text-lg font-bold text-green-950">Enviar imagem</h2>
        <p className="mt-1 text-sm text-slate-600">
          JPEG, PNG, WebP ou GIF, até 4 MB. Imagens de outros sites não precisam
          ser cadastradas: cole o endereço delas direto no editor ou na capa.
        </p>

        <button
          type="button"
          disabled={!canAdd}
          onClick={handleUpload}
          className={`${ui.primaryBtn} mt-4`}
        >
          {uploading ? "Enviando..." : "Enviar do computador"}
        </button>

        {addError && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {addError}
          </p>
        )}
        {notice && (
          <p role="status" className="mt-3 text-sm text-green-800">
            {notice}
          </p>
        )}
      </section>

      <p role="status" className="sr-only">
        {copiedId ? "Endereço copiado" : ""}
      </p>

      {error && (
        <div className="mb-4 flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-white p-4">
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
          {images === null && (
            <button type="button" onClick={load} className={ui.secondaryBtn}>
              Tentar novamente
            </button>
          )}
        </div>
      )}

      {images === null && !error && (
        <ul
          className="grid animate-pulse grid-cols-1 gap-4 motion-reduce:animate-none sm:grid-cols-2 xl:grid-cols-3"
          role="status"
          aria-label="Carregando imagens"
        >
          {[0, 1, 2].map((i) => (
            <li key={i} className={`${ui.panel} overflow-hidden`}>
              <div className="aspect-video bg-slate-200" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-2/3 rounded bg-slate-200" />
                <div className="h-4 w-full rounded bg-slate-200" />
              </div>
            </li>
          ))}
        </ul>
      )}

      {images?.length === 0 && (
        <div className={`${ui.panel} p-8 text-center`}>
          <p className="text-lg font-bold text-green-950">
            Nenhuma imagem enviada
          </p>
          <p className="mt-1 text-slate-600">
            Envie a primeira imagem pelo botão acima.
          </p>
        </div>
      )}

      {images && images.length > 0 && (
        <>
          <p className="mb-3 text-sm text-slate-500" aria-live="polite">
            {images.length} {images.length === 1 ? "imagem" : "imagens"}
          </p>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {images.map((image) => {
              const busy = busyId === image.image_id;
              const copied = copiedId === image.image_id;

              return (
                <li
                  key={image.image_id}
                  className={`${ui.panel} flex flex-col overflow-hidden`}
                >
                  <Thumb src={image.path} />

                  <div className="flex flex-1 flex-col p-4">
                    <p className="truncate font-semibold text-green-950">
                      {fileName(image.path)}
                    </p>
                    <p
                      className="mt-1 select-all truncate text-sm text-slate-500"
                      title={image.path}
                    >
                      {image.path}
                    </p>

                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => copy(image)}
                        className={`${ui.secondaryBtn} flex-1`}
                      >
                        {copied ? "Copiado" : "Copiar endereço"}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => askRemove(image)}
                        className={ui.dangerBtn}
                      >
                        {busy ? "Verificando..." : "Apagar"}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {toDelete && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-4 sm:items-center"
          onClick={() => !deleting && setToDelete(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-image-title"
            aria-describedby="delete-image-desc"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-300 bg-white p-6 shadow-xl"
          >
            <div className="mb-4 overflow-hidden rounded-xl border border-slate-200">
              <Thumb src={toDelete.image.path} />
            </div>

            <h3
              id="delete-image-title"
              className="text-xl font-bold text-green-950"
            >
              Apagar esta imagem?
            </h3>
            <p id="delete-image-desc" className="mt-2 text-slate-600">
              {toDelete.count > 0
                ? `Ela é usada em ${toDelete.count} ${toDelete.count === 1 ? "post" : "posts"}. Se você apagar, deixa de aparecer ${toDelete.count === 1 ? "nele" : "neles"}. `
                : "Ela não é usada em nenhum post. "}
              Essa ação não pode ser desfeita.
            </p>

            {deleteError && (
              <p className="mt-3 text-sm text-red-700">{deleteError}</p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                autoFocus
                disabled={deleting}
                onClick={() => setToDelete(null)}
                className={ui.secondaryBtn}
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmRemove}
                className={ui.dangerSolidBtn}
              >
                {deleting ? "Apagando..." : "Apagar imagem"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
