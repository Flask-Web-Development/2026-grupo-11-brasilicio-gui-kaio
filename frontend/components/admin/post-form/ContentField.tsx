import type { RefObject } from "react";
import type { Editor } from "@tiptap/react";

import RichTextEditor from "@/components/editor/RichTextEditor";

type ContentFieldProps = {
  value: string;
  onChange: (html: string) => void;
  editorRef: RefObject<Editor | null>;
  showError: boolean; // conteúdo vazio na hora de salvar
};

// conteúdo do post, no editor de texto
export default function ContentField({
  value,
  onChange,
  editorRef,
  showError,
}: ContentFieldProps) {
  return (
    <>
      <div className="mb-2">
        <span
          id="post-content-label"
          className="block text-sm font-medium text-slate-700"
        >
          Conteúdo
        </span>
      </div>

      <RichTextEditor
        value={value}
        onChange={onChange}
        editorRef={editorRef}
        hasError={showError}
        labelledBy="post-content-label"
        describedBy={showError ? "post-content-error" : undefined}
      />

      {showError && (
        <p
          id="post-content-error"
          role="alert"
          className="mt-2 text-sm text-red-700"
        >
          Escreva o conteúdo da publicação.
        </p>
      )}
    </>
  );
}
