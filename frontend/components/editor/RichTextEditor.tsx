import { useEffect } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";

import { createEditorExtensions } from "./extensions";
import { editorAttributes } from "./styles";
import Toolbar from "./Toolbar";

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  hasError?: boolean;
  labelledBy?: string;
  describedBy?: string;
  editorRef?: { current: Editor | null }; // dá acesso ao editor (ex.: focar na validação)
};

// editor de texto dos posts (TipTap): barra de formatação + "folha" de edição.
// Grava HTML; quem exibe o conteúdo precisa sanitizá-lo (lib/sanitize).
export default function RichTextEditor({
  value,
  onChange,
  hasError = false,
  labelledBy,
  describedBy,
  editorRef,
}: RichTextEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: createEditorExtensions(),
    content: value,
    editorProps: {
      attributes: editorAttributes(hasError, labelledBy, describedBy),
    },
    onUpdate: ({ editor }) => {
      // também permite documentos só com imagens ou vídeos
      onChange(editor.isEmpty ? "" : editor.getHTML());
    },
  });

  const isEmpty = !editor || editor.isEmpty;

  useEffect(() => {
    if (editorRef) {
      editorRef.current = editor;
    }

    return () => {
      if (editorRef?.current === editor) {
        editorRef.current = null;
      }
    };
  }, [editor, editorRef]);

  useEffect(() => {
    editor?.setOptions({
      editorProps: {
        attributes: editorAttributes(hasError, labelledBy, describedBy),
      },
    });
  }, [editor, hasError, labelledBy, describedBy]);

  return (
    <div
      className={`relative z-0 w-full rounded-xl border bg-white ${
        hasError ? "border-red-400" : "border-slate-300"
      }`}
    >
      <div className="sticky md:top-[3rem] top-[4rem] z-50 border-b border-slate-200 bg-white p-2 shadow-sm">
        <Toolbar editor={editor} />
      </div>

      <div className="px-2 pb-3 sm:px-4 sm:pb-4">
        <div className="relative mt-2 overflow-x-auto min-h-96 border border-slate-200 bg-white px-5 py-6 shadow-sm sm:px-12 sm:py-10">
          {isEmpty && (
            <p
              aria-hidden
              className="pointer-events-none absolute left-5 top-8 text-slate-400 sm:left-12 sm:top-12"
            >
              Escreva o conteúdo do post...
            </p>
          )}

          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  );
}
