"use client";

import { useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import RichTextEditor from "../Tippytappy";

import Link from "next/link";
import { Bricolage_Grotesque, Source_Serif_4 } from "next/font/google";

import { ui } from "@/components/admin/AdminShell";
import { slugify } from "@/lib/slug";
import {
  UPLOADED_IMAGE_PREFIX,
  parseImageSrc,
  pickImageFile,
  uploadImageFile,
} from "@/lib/imageUpload";
import { PostStatus } from "@/types/post";
import type { Tag } from "@/types/tag";

const display = Bricolage_Grotesque({ subsets: ["latin"] });
const reading = Source_Serif_4({ subsets: ["latin"] });

export const formShell = `${display.className} min-h-[calc(100svh-5rem)] bg-slate-200 text-slate-700 md:min-h-[calc(100svh-4rem)]`;

export type PostFormValues = {
  title: string;
  slug: string;
  subtitle: string;
  content: string;
  status: PostStatus;
  isFixed: boolean;
  tags: string[];
  thumbnailUrl: string;
  thumbnailAlt: string;
};

// corpo enviado para createPost / updatePost
// (autor e datas vêm do token: não enviar published_by etc.)
export const toPayload = (v: PostFormValues) => ({
  slug: v.slug,
  title: v.title,
  subtitle: v.subtitle || null,
  content: v.content,
  is_fixed: v.isFixed,
  status: v.status,
  tags: v.tags,
  // sempre enviado: "" vira null e remove a capa no backend
  thumbnail_url: v.thumbnailUrl || null,
  thumbnail_alt: v.thumbnailUrl ? v.thumbnailAlt || null : null,
});

// aceita URL http(s) completa ou path de imagem enviada; null se for inválido
export const parseImageUrl = parseImageSrc;

// slug: só letras minúsculas, números e hífen (ex.: "aviso-da-matricula-2026")
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// usada enquanto a pessoa digita/cola: remove acentos, troca espaços por hífen,
// descarta qualquer outro caractere e evita hífens repetidos.
// Não apara hífens das pontas, senão não dá para digitar "meu-post" letra a letra.
function sanitizeSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // acentos: "ç" → "c", "ã" → "a"
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-{2,}/g, "-");
}

// usada ao sair do campo, ao gerar do título e ao enviar: também remove hífens das pontas
const finalizeSlug = (value: string) =>
  sanitizeSlug(value).replace(/^-+|-+$/g, "");

const EMPTY: PostFormValues = {
  title: "",
  slug: "",
  subtitle: "",
  content: "",
  status: PostStatus.RASCUNHO,
  isFixed: false,
  tags: [],
  thumbnailUrl: "",
  thumbnailAlt: "",
};

const bandInput =
  "w-full border-0 border-b-2 border-green-100/30 bg-transparent text-white placeholder:text-green-100/40 focus:border-amber-400 focus:outline-none";

export function PostFormSkeleton() {
  return (
    <div
      className={`${formShell} animate-pulse motion-reduce:animate-none`}
      role="status"
    >
      <span className="sr-only">Carregando post</span>

      <div className="bg-green-950">
        <div className="mx-auto w-full max-w-5xl px-4 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-6">
          <div className="h-9 w-48 rounded-full bg-green-900" />
          <div className="mt-5 h-9 w-full max-w-2xl rounded bg-green-900" />
          <div className="mt-4 h-5 w-full max-w-xl rounded bg-green-900" />
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-10 lg:py-12">
        <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-6 sm:p-10 lg:order-first">
          <div className="h-5 w-full rounded bg-slate-200" />
          <div className="h-5 w-full rounded bg-slate-200" />
          <div className="h-5 w-2/3 rounded bg-slate-200" />
        </div>
        <div className="space-y-4 lg:order-last">
          <div className="h-12 rounded bg-slate-300" />
          <div className="h-12 rounded bg-slate-300" />
        </div>
      </div>
    </div>
  );
}

export default function PostForm({
  mode,
  initial,
  allTags,
  tagsLoading = false,
  tagsError = "",
  locked = false,
  saving,
  error,
  onSubmit,
}: {
  mode: "create" | "edit";
  initial?: PostFormValues;
  allTags: Tag[];
  tagsLoading?: boolean;
  tagsError?: string;
  locked?: boolean; // post na lixeira: o backend não deixa editar
  saving: boolean;
  error: string;
  onSubmit: (values: PostFormValues) => void;
}) {
  const start = initial ?? EMPTY;

  const editorRef = useRef<Editor | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(start.title);
  const [slug, setSlug] = useState(start.slug);
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [subtitle, setSubtitle] = useState(start.subtitle);
  const [content, setContent] = useState(start.content);
  const [status, setStatus] = useState<PostStatus>(start.status);
  const [isFixed, setIsFixed] = useState(start.isFixed);
  const [selectedTags, setSelectedTags] = useState<string[]>(start.tags);
  const [thumbnailUrl, setThumbnailUrl] = useState(start.thumbnailUrl);
  const [thumbnailAlt, setThumbnailAlt] = useState(start.thumbnailAlt);
  // URL cuja imagem falhou ao carregar no preview (aviso, não bloqueia salvar)
  const [brokenThumbnail, setBrokenThumbnail] = useState("");
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [thumbnailError, setThumbnailError] = useState("");
  const [localError, setLocalError] = useState("");

  const published = status === PostStatus.PUBLICADO;
  const fixedPreview = isFixed && published;
  const revertingToDraft = start.status === PostStatus.PUBLICADO && !published;
  const formError = localError || error;
  const thumbnailPreview = thumbnailUrl.trim()
    ? parseImageUrl(thumbnailUrl)
    : null;
  // imagem do próprio sistema (upload ou galeria): não mostra o endereço interno
  const thumbnailIsUploaded = thumbnailUrl
    .trim()
    .startsWith(UPLOADED_IMAGE_PREFIX);

  async function uploadThumbnail() {
    const file = await pickImageFile();
    if (!file) return;
    setThumbnailError("");
    setUploadingThumbnail(true);
    try {
      setThumbnailUrl(await uploadImageFile(file));
    } catch (e) {
      setThumbnailError(
        e instanceof Error ? e.message : "Falha ao enviar a imagem.",
      );
    } finally {
      setUploadingThumbnail(false);
    }
  }

  const slugInvalid = slug.length > 0 && !SLUG_REGEX.test(slug);

  function changeTitle(value: string) {
    setTitle(value);
    // no post novo o slug acompanha o título até a pessoa editar o slug na mão
    if (!slugTouched) setSlug(finalizeSlug(slugify(value)));
  }

  function changeStatus(next: PostStatus) {
    setStatus(next);
    if (next !== PostStatus.PUBLICADO) setIsFixed(false); // backend recusa fixar rascunho
  }

  function toggleTag(id: string) {
    setSelectedTags((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id],
    );
  }

  function submit() {
    setLocalError("");

    if (!title.trim()) {
      setLocalError("Informe um título para o post.");
      titleRef.current?.focus();
      return;
    }

    const finalSlug = finalizeSlug(slug);
    if (!finalSlug) {
      setLocalError("O slug é obrigatório.");
      document.getElementById("post-slug")?.focus();
      return;
    }

    if (!SLUG_REGEX.test(finalSlug)) {
      setLocalError("O slug só pode ter letras minúsculas, números e hífen.");
      document.getElementById("post-slug")?.focus();
      return;
    }

    const thumbnail = thumbnailUrl.trim();
    const parsedThumbnail = thumbnail ? parseImageUrl(thumbnail) : "";
    if (parsedThumbnail === null) {
      setLocalError(
        "A imagem de capa precisa ser um endereço http:// ou https:// (ou uma imagem enviada).",
      );
      document.getElementById("post-thumbnail")?.focus();
      return;
    }

    if (!content.trim()) {
      setLocalError("Escreva o conteúdo da publicação.");
      editorRef.current?.commands.focus();
      return;
    }

    onSubmit({
      title: title.trim(),
      slug: finalSlug,
      subtitle: subtitle.trim(),
      content: content.trim(),
      status,
      isFixed: isFixed && published,
      tags: selectedTags,
      thumbnailUrl: parsedThumbnail,
      thumbnailAlt: thumbnailAlt.trim(),
    });
  }

  const submitLabel = saving
    ? "Salvando..."
    : mode === "edit"
      ? "Salvar alterações"
      : published
        ? "Publicar post"
        : "Salvar rascunho";

  return (
    <div className={formShell}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <fieldset disabled={locked || saving} className="contents">
          <header className="bg-green-950">
            <div className="mx-auto w-full max-w-5xl px-4 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                  href="/admin/dashboard"
                  className="inline-flex items-center gap-2 rounded-full border border-green-100/40 bg-green-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-green-100 hover:bg-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                >
                  <span aria-hidden="true" className="text-lg leading-none">
                    ←
                  </span>
                  Voltar para posts
                </Link>
                <h1 className="text-base font-semibold text-green-100">
                  {mode === "create" ? "Novo post" : "Editar post"}
                </h1>
              </div>

              <div
                className={`mt-5 max-w-3xl border-l-4 pl-4 sm:pl-5 ${
                  fixedPreview ? "border-amber-400" : "border-transparent"
                }`}
              >
                {fixedPreview && (
                  <span className="mb-3 inline-block rounded-md bg-amber-400 px-2 py-0.5 text-xs font-semibold text-green-950">
                    Fixado
                  </span>
                )}

                <label
                  htmlFor="post-title"
                  className="block text-sm text-green-100/80"
                >
                  Título
                </label>
                <input
                  ref={titleRef}
                  id="post-title"
                  value={title}
                  onChange={(e) => changeTitle(e.target.value)}
                  placeholder="Título da publicação"
                  className={`${bandInput} pb-2 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-4xl`}
                />

                <label
                  htmlFor="post-subtitle"
                  className="mt-4 block text-sm text-green-100/80"
                >
                  Subtítulo (opcional)
                </label>
                <input
                  id="post-subtitle"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Uma frase que resume a publicação"
                  className={`${reading.className} ${bandInput} border-b pb-1.5 text-base text-green-100 sm:text-lg`}
                />
              </div>
            </div>
          </header>

          <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-10 lg:py-12">
            <aside
              aria-label="Configurações do post"
              className="divide-y divide-slate-300 border-y border-slate-300 lg:order-last lg:sticky lg:top-24 lg:self-start"
            >
              <fieldset className="min-w-0 py-4">
                <legend className="text-sm text-slate-500">Status</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-pressed={!published}
                    onClick={() => changeStatus(PostStatus.RASCUNHO)}
                    className={ui.chip(!published)}
                  >
                    Rascunho
                  </button>
                  <button
                    type="button"
                    aria-pressed={published}
                    onClick={() => changeStatus(PostStatus.PUBLICADO)}
                    className={ui.chip(published)}
                  >
                    Publicado
                  </button>
                </div>
                {revertingToDraft && (
                  <p className="mt-3 text-sm text-slate-600">
                    Ao voltar para rascunho, o post sai do blog e a data de
                    publicação é apagada. Se publicar de novo, a data será a de
                    agora.
                  </p>
                )}
              </fieldset>

              <div className="py-4">
                <label className="flex min-h-11 items-start gap-3">
                  <input
                    type="checkbox"
                    checked={isFixed}
                    disabled={!published}
                    onChange={(e) => setIsFixed(e.target.checked)}
                    className="mt-0.5 size-5 accent-green-800"
                  />
                  <span className="font-semibold text-green-950">
                    Fixar no topo do blog
                  </span>
                </label>
                <p className="text-sm text-slate-500">
                  Só posts publicados podem ser fixados.
                </p>
              </div>

              <fieldset className="min-w-0 py-4">
                <legend className="text-sm text-slate-500">Tags</legend>
                <div className="mt-2">
                  {tagsLoading ? (
                    <p className="text-sm text-slate-500">Carregando tags...</p>
                  ) : allTags.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      Nenhuma tag cadastrada.{" "}
                      <Link
                        href="/admin/dashboard/tags"
                        className="font-medium text-green-800 underline underline-offset-2"
                      >
                        Criar tags
                      </Link>
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {allTags.map((t) => (
                        <button
                          key={t.tag_id}
                          type="button"
                          aria-pressed={selectedTags.includes(t.tag_id)}
                          onClick={() => toggleTag(t.tag_id)}
                          className={ui.chip(selectedTags.includes(t.tag_id))}
                        >
                          {t.name}
                        </button>
                      ))}
                    </div>
                  )}
                  {tagsError && (
                    <p className="mt-2 text-sm text-red-700">{tagsError}</p>
                  )}
                </div>
              </fieldset>

              <div className="py-4">
                <label
                  htmlFor="post-thumbnail"
                  className="text-sm text-slate-500"
                >
                  Imagem de capa (opcional)
                </label>
                {thumbnailIsUploaded ? (
                  <p className="mt-2 text-sm font-medium text-green-900">
                    Imagem enviada. Para usar outra, remova a capa ou envie um
                    novo arquivo.
                  </p>
                ) : (
                  <input
                    id="post-thumbnail"
                    type="text"
                    inputMode="url"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    placeholder="https://..."
                    aria-describedby="post-thumbnail-help"
                    className={`${ui.input} mt-2 text-sm`}
                  />
                )}
                {thumbnailPreview && (
                  <div className="mt-3 aspect-video w-full overflow-hidden rounded-lg border border-slate-300 bg-slate-100">
                    {brokenThumbnail === thumbnailPreview ? (
                      <p className="flex size-full items-center justify-center p-3 text-center text-sm text-red-700">
                        Não foi possível carregar a imagem deste endereço.
                      </p>
                    ) : (
                      <img
                        key={thumbnailPreview}
                        src={thumbnailPreview}
                        alt="Prévia da imagem de capa"
                        className="size-full object-cover"
                        onError={() => setBrokenThumbnail(thumbnailPreview)}
                      />
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={uploadThumbnail}
                  disabled={uploadingThumbnail}
                  className={`${ui.secondaryBtn} mt-3 w-full`}
                >
                  {uploadingThumbnail ? "Enviando..." : "Enviar do computador"}
                </button>
                {thumbnailError && (
                  <p role="alert" className="mt-2 text-sm text-red-700">
                    {thumbnailError}
                  </p>
                )}
                <p
                  id="post-thumbnail-help"
                  className="mt-2 text-sm text-slate-500"
                >
                  Cole um endereço ou envie um arquivo (JPEG, PNG, WebP ou GIF,
                  até 4 MB). Aparece no card do blog e no topo do post.
                </p>
                {thumbnailPreview && (
                  <>
                    <label className="mt-4 block text-sm text-slate-500">
                      Descrição da imagem de capa
                    </label>
                    <textarea
                      rows={2}
                      maxLength={500}
                      value={thumbnailAlt}
                      onChange={(e) => setThumbnailAlt(e.target.value)}
                      placeholder="Ex.: Estudantes na quadra do campus durante os jogos internos"
                      className={`${ui.input} mt-2 py-2 text-sm`}
                    />
                    <p className="mt-1 text-sm text-slate-500">
                      Lida por leitores de tela no topo do post. Descreva o que
                      a imagem mostra; deixe vazio se for só decorativa.
                    </p>
                  </>
                )}
                {thumbnailUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setThumbnailUrl("");
                      setThumbnailAlt("");
                    }}
                    className={`${ui.secondaryBtn} mt-3 w-full`}
                  >
                    Remover capa
                  </button>
                )}
              </div>

              <div className="py-4">
                <label htmlFor="post-slug" className="text-sm text-slate-500">
                  Endereço (slug)
                </label>
                <input
                  id="post-slug"
                  value={slug}
                  onChange={(e) => {
                    setSlug(sanitizeSlug(e.target.value));
                    setSlugTouched(true);
                  }}
                  onBlur={() => setSlug((s) => finalizeSlug(s))}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-invalid={slugInvalid}
                  aria-describedby="post-slug-help"
                  className={`${ui.input} mt-2 text-sm`}
                />
                <p id="post-slug-help" className="mt-2 text-sm text-slate-500">
                  Use apenas letras minúsculas, números e hífen (-). Espaços
                  viram hífen.
                </p>
                <p className="mt-2 break-all text-sm text-slate-500">
                  /blog/{slug || "…"}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSlug(finalizeSlug(slugify(title)));
                    setSlugTouched(false);
                  }}
                  className={`${ui.secondaryBtn} mt-3 w-full`}
                >
                  Gerar a partir do título
                </button>
                {mode === "edit" && (
                  <p className="mt-2 text-sm text-slate-500">
                    Mudar o slug quebra os links antigos do post.
                  </p>
                )}
              </div>
            </aside>

            <article className="min-w-0 rounded-2xl border border-slate-300 bg-white p-6 sm:p-10 lg:order-first">
              {locked && (
                <p
                  role="alert"
                  className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                >
                  Este post está na lixeira e não pode ser editado. Restaure-o
                  antes de editar.{" "}
                  <Link
                    href="/admin/dashboard/trash"
                    className="font-semibold underline underline-offset-2"
                  >
                    Ir para a lixeira
                  </Link>
                </p>
              )}

              <div className="mb-2">
                <span
                  id="post-content-label"
                  className="block text-sm font-medium text-slate-700"
                >
                  Conteúdo
                </span>
              </div>

              <RichTextEditor
                value={content}
                onChange={setContent}
                editorRef={editorRef}
                hasError={Boolean(localError && !content.trim())}
                labelledBy="post-content-label"
                describedBy={
                  localError && !content.trim()
                    ? "post-content-error"
                    : undefined
                }
              />

              {localError && !content.trim() && (
                <p
                  id="post-content-error"
                  role="alert"
                  className="mt-2 text-sm text-red-700"
                >
                  Escreva o conteúdo da publicação.
                </p>
              )}
              <div className="mt-10 border-t border-slate-200 pt-6">
                {formError && (
                  <p role="alert" className="mb-4 text-sm text-red-700">
                    {formError}
                  </p>
                )}
                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={uploadingThumbnail}
                    className={ui.primaryBtn}
                  >
                    {submitLabel}
                  </button>
                  <Link href="/admin/dashboard" className={ui.secondaryBtn}>
                    Cancelar
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </fieldset>
      </form>
    </div>
  );
}
