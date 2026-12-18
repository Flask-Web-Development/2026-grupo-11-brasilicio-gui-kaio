import { useRef, useState } from "react";
import type { Editor } from "@tiptap/react";

import { useImageUpload } from "@/hooks/useImageUpload";

import { DEFAULT_COVER_CROP, type CoverCrop } from "@/lib/cover";
import { parseImageSrc, pickImageFile } from "@/lib/imageUpload";
import {
  finalizeSlug,
  isReservedSlug,
  isValidSlug,
  sanitizeSlug,
  slugify,
} from "@/lib/slug";

import { PostStatus } from "@/types/post";

import { EMPTY_POST_FORM, type PostFormValues } from "./values";

type UsePostFormOptions = {
  mode: "create" | "edit";
  initial?: PostFormValues;
  onSubmitAction: (values: PostFormValues) => void;
};

// estado, regras e validação do formulário de post
export function usePostForm({ mode, initial, onSubmitAction }: UsePostFormOptions) {
  const start = initial ?? EMPTY_POST_FORM;

  // campos que recebem o foco quando a validação falha
  const titleRef = useRef<HTMLInputElement>(null);
  const slugRef = useRef<HTMLInputElement>(null);
  const thumbnailRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<Editor | null>(null);

  const [title, setTitle] = useState(start.title);
  const [slug, setSlug] = useState(start.slug);
  // no post novo o slug acompanha o título até a pessoa editar o slug na mão
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [subtitle, setSubtitle] = useState(start.subtitle);
  const [content, setContent] = useState(start.content);
  const [status, setStatus] = useState<PostStatus>(start.status);
  const [isFixed, setIsFixed] = useState(start.isFixed);
  const [tags, setTags] = useState<string[]>(start.tags);
  const [thumbnailUrl, setThumbnailUrl] = useState(start.thumbnailUrl);
  const [thumbnailAlt, setThumbnailAlt] = useState(start.thumbnailAlt);
  const [thumbnailCrop, setThumbnailCrop] = useState<CoverCrop>(start.thumbnailCrop);
  const [localError, setLocalError] = useState("");
  const thumbnailUpload = useImageUpload();

  const published = status === PostStatus.PUBLICADO;

  function changeTitle(value: string) {
    setTitle(value);
    if (!slugTouched) setSlug(finalizeSlug(slugify(value)));
  }

  function changeSlug(value: string) {
    setSlug(sanitizeSlug(value));
    setSlugTouched(true);
  }

  // ao sair do campo: tira os hífens das pontas
  function finishSlug() {
    setSlug((s) => finalizeSlug(s));
  }

  // "Gerar a partir do título": volta a acompanhar o título
  function slugFromTitle() {
    setSlug(finalizeSlug(slugify(title)));
    setSlugTouched(false);
  }

  function changeStatus(next: PostStatus) {
    setStatus(next);
    if (next !== PostStatus.PUBLICADO) setIsFixed(false); // backend recusa fixar rascunho
  }

  function toggleTag(id: string) {
    setTags((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id],
    );
  }

  // outra imagem de capa: o formato e o enquadramento da anterior não valem mais
  function changeThumbnailUrl(value: string) {
    setThumbnailUrl(value);
    setThumbnailCrop(DEFAULT_COVER_CROP);
  }

  async function uploadThumbnail() {
    const file = await pickImageFile();
    if (!file) return;
    const image = await thumbnailUpload.upload(file);
    if (image) changeThumbnailUrl(image.path);
  }

  function removeThumbnail() {
    changeThumbnailUrl("");
    setThumbnailAlt("");
  }

  // valida na ordem dos campos; no primeiro erro, mostra a mensagem e foca o campo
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
      slugRef.current?.focus();
      return;
    }

    if (!isValidSlug(finalSlug)) {
      setLocalError("O slug só pode ter letras minúsculas, números e hífen.");
      slugRef.current?.focus();
      return;
    }

    if (isReservedSlug(finalSlug)) {
      setLocalError(
        `"${finalSlug}" é o endereço de uma página do site. Escolha outro slug.`,
      );
      slugRef.current?.focus();
      return;
    }

    const thumbnail = thumbnailUrl.trim();
    const parsedThumbnail = thumbnail ? parseImageSrc(thumbnail) : "";
    if (parsedThumbnail === null) {
      setLocalError(
        "A imagem de capa precisa ser um endereço http:// ou https:// (ou uma imagem enviada).",
      );
      thumbnailRef.current?.focus();
      return;
    }

    if (!content.trim()) {
      setLocalError("Escreva o conteúdo da publicação.");
      editorRef.current?.commands.focus();
      return;
    }

    onSubmitAction({
      title: title.trim(),
      slug: finalSlug,
      subtitle: subtitle.trim(),
      content: content.trim(),
      status,
      isFixed: isFixed && published,
      tags,
      thumbnailUrl: parsedThumbnail,
      thumbnailAlt: thumbnailAlt.trim(),
      thumbnailCrop,
    });
  }

  return {
    // valores
    title,
    slug,
    subtitle,
    content,
    status,
    isFixed,
    tags,
    thumbnailUrl,
    thumbnailAlt,
    thumbnailCrop,
    // estado calculado
    published,
    fixedPreview: isFixed && published, // mostra a faixa e o selo "Fixado", como no blog
    revertingToDraft: start.status === PostStatus.PUBLICADO && !published,
    slugInvalid: slug.length > 0 && (!isValidSlug(slug) || isReservedSlug(slug)),
    contentMissing: Boolean(localError) && !content.trim(),
    localError,
    uploadingThumbnail: thumbnailUpload.uploading,
    thumbnailError: thumbnailUpload.error,
    // campos com foco na validação
    titleRef,
    slugRef,
    thumbnailRef,
    editorRef,
    // ações
    changeTitle,
    setSubtitle,
    changeSlug,
    finishSlug,
    slugFromTitle,
    setContent,
    changeStatus,
    setIsFixed,
    toggleTag,
    changeThumbnailUrl,
    setThumbnailAlt,
    setThumbnailCrop,
    uploadThumbnail,
    removeThumbnail,
    submit,
  };
}
