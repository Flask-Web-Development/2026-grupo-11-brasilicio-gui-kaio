import Link from "next/link";

import DetailLayout from "@/components/layout/DetailLayout";
import PageShell from "@/components/layout/PageShell";
import Alert from "@/components/ui/Alert";

import type { Tag } from "@/types/tag";

import ContentField from "./ContentField";
import FixedField from "./FixedField";
import FormActions from "./FormActions";
import PostFormHero from "./PostFormHero";
import SlugField from "./SlugField";
import StatusField from "./StatusField";
import TagPicker from "./TagPicker";
import ThumbnailField from "./ThumbnailField";
import { usePostForm } from "./usePostForm";
import type { PostFormValues } from "./values";

type Props = {
  mode: "create" | "edit";
  initial?: PostFormValues;
  allTags: Tag[];
  tagsLoading?: boolean;
  tagsError?: string;
  locked?: boolean; // post na lixeira: o backend não deixa editar
  saving: boolean;
  error: string;
  onSubmitAction: (values: PostFormValues) => void;
};

// formulário de criação e edição de post
export default function PostForm({
  mode,
  initial,
  allTags,
  tagsLoading = false,
  tagsError = "",
  locked = false,
  saving,
  error,
  onSubmitAction,
}: Props) {
  const form = usePostForm({ mode, initial, onSubmitAction });

  const submitLabel = saving
    ? "Salvando..."
    : mode === "edit"
      ? "Salvar alterações"
      : form.published
        ? "Publicar post"
        : "Salvar rascunho";

  return (
    <PageShell>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.submit();
        }}
      >
        <fieldset disabled={locked || saving} className="contents">
          <PostFormHero
            mode={mode}
            fixedPreview={form.fixedPreview}
            title={form.title}
            onTitleChange={form.changeTitle}
            subtitle={form.subtitle}
            onSubtitleChange={form.setSubtitle}
            titleRef={form.titleRef}
          />

          <DetailLayout
            asideLabel="Configurações do post"
            aside={
              <div className="divide-y divide-slate-300 border-y border-slate-300">
                <StatusField
                  value={form.status}
                  onChange={form.changeStatus}
                  revertingToDraft={form.revertingToDraft}
                />
                <FixedField
                  checked={form.isFixed}
                  disabled={!form.published}
                  onChange={form.setIsFixed}
                />
                <TagPicker
                  tags={allTags}
                  selected={form.tags}
                  onToggle={form.toggleTag}
                  loading={tagsLoading}
                  error={tagsError}
                />
                <ThumbnailField
                  url={form.thumbnailUrl}
                  alt={form.thumbnailAlt}
                  crop={form.thumbnailCrop}
                  onUrlChange={form.changeThumbnailUrl}
                  onCropChange={form.setThumbnailCrop}
                  onAltChange={form.setThumbnailAlt}
                  onUpload={form.uploadThumbnail}
                  onRemove={form.removeThumbnail}
                  uploading={form.uploadingThumbnail}
                  uploadError={form.thumbnailError}
                  inputRef={form.thumbnailRef}
                />
                <SlugField
                  value={form.slug}
                  invalid={form.slugInvalid}
                  editing={mode === "edit"}
                  onChange={form.changeSlug}
                  onBlur={form.finishSlug}
                  onGenerate={form.slugFromTitle}
                  inputRef={form.slugRef}
                />
              </div>
            }
          >
            <article className="rounded-2xl border border-slate-300 bg-white p-6 sm:p-10">
              {locked && (
                <Alert className="mb-6">
                  Este post está na lixeira e não pode ser editado. Restaure-o
                  antes de editar.{" "}
                  <Link
                    href="/admin/dashboard/trash"
                    className="cursor-pointer rounded-sm font-semibold underline underline-offset-2 transition-colors duration-150 hover:bg-black/5 active:bg-black/10"
                  >
                    Ir para a lixeira
                  </Link>
                </Alert>
              )}

              <ContentField
                value={form.content}
                onChange={form.setContent}
                editorRef={form.editorRef}
                showError={form.contentMissing}
              />

              <FormActions
                error={form.localError || error}
                submitLabel={submitLabel}
                submitDisabled={form.uploadingThumbnail}
              />
            </article>
          </DetailLayout>
        </fieldset>
      </form>
    </PageShell>
  );
}
