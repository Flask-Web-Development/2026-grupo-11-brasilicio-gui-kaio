"use client";

import { useEffect, type ReactNode } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";

type Props = {
  value: string;
  onChange: (html: string) => void;
  hasError?: boolean;
  labelledBy?: string;
  describedBy?: string;
  /** Permite ao formulário focar o editor quando a validação falha. */
  editorRef?: { current: Editor | null };
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-600";

const pageClass = [
  "min-h-[24rem] outline-none leading-relaxed text-slate-900",
  "[&_p]:my-2",
  "[&_h1]:mt-6 [&_h1]:mb-2 [&_h1]:text-3xl [&_h1]:font-bold",
  "[&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-2xl [&_h2]:font-bold",
  "[&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:text-xl [&_h3]:font-semibold",
  "[&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6",
  "[&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6",
  "[&_blockquote]:my-3 [&_blockquote]:border-l-4 [&_blockquote]:border-slate-300 [&_blockquote]:pl-4 [&_blockquote]:text-slate-600",
  "[&_a]:text-blue-700 [&_a]:underline",
].join(" ");

const editorAttributes = (hasError: boolean, labelledBy?: string, describedBy?: string) => ({
  id: "post-content",
  role: "textbox",
  "aria-multiline": "true",
  "aria-invalid": String(hasError),
  ...(labelledBy ? { "aria-labelledby": labelledBy } : {}),
  ...(describedBy ? { "aria-describedby": describedBy } : {}),
  class: pageClass,
});

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function ToolButton({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      // Evita que o clique tire a seleção do texto antes do comando rodar.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`flex size-10 items-center justify-center rounded-md text-sm text-slate-700 transition-colors hover:bg-slate-300/60 disabled:opacity-40 disabled:hover:bg-transparent sm:size-9 ${
        active ? "bg-sky-200 text-sky-900" : ""
      } ${focusRing}`}
    >
      {children}
    </button>
  );
}

const Divider = () => <span aria-hidden className="mx-1 h-5 w-px bg-slate-400/50" />;

function Toolbar({ editor }: { editor: Editor | null }) {
  if (!editor) return <div className="h-12" />;

  const s = {
    bold: editor.isActive("bold"),
    italic: editor.isActive("italic"),
    underline: editor.isActive("underline"),
    strike: editor.isActive("strike"),
    link: editor.isActive("link"),
    bullet: editor.isActive("bulletList"),
    ordered: editor.isActive("orderedList"),
    quote: editor.isActive("blockquote"),
    block: editor.isActive("heading", { level: 1 })
      ? "1"
      : editor.isActive("heading", { level: 2 })
        ? "2"
        : editor.isActive("heading", { level: 3 })
          ? "3"
          : "p",
    align: ["left", "center", "right", "justify"].find((a) => editor.isActive({ textAlign: a })) ?? "left",
    canUndo: editor.can().undo(),
    canRedo: editor.can().redo(),
  };

  const setLink = () => {
    const previous = editor.getAttributes("link").href as string | undefined;
    const input = window.prompt("Endereço do link (deixe vazio para remover):", previous ?? "https://");
    if (input === null) return;
    const url = input.trim();
    if (!url || url === "https://") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    const href = /^(https?:|mailto:|\/)/i.test(url) ? url : `https://${url}`;
    editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
  };

  const setBlock = (value: string) => {
    const chain = editor.chain().focus();
    if (value === "p") chain.setParagraph().run();
    else chain.setHeading({ level: Number(value) as 1 | 2 | 3 }).run();
  };

  const aligns = [
    { value: "left", label: "Alinhar à esquerda", path: <><path d="M21 6H3" /><path d="M15 12H3" /><path d="M17 18H3" /></> },
    { value: "center", label: "Centralizar", path: <><path d="M21 6H3" /><path d="M17 12H7" /><path d="M19 18H5" /></> },
    { value: "right", label: "Alinhar à direita", path: <><path d="M21 6H3" /><path d="M21 12H9" /><path d="M21 18H7" /></> },
    { value: "justify", label: "Justificar", path: <><path d="M3 6h18" /><path d="M3 12h18" /><path d="M3 18h18" /></> },
  ];

  return (
    <div
      role="toolbar"
      aria-label="Formatação do texto"
      className="flex flex-wrap items-center gap-0.5 rounded-2xl bg-[#edf2fa] px-2 py-1 text-slate-700 sm:rounded-full"
    >
      <ToolButton label="Desfazer" disabled={!s.canUndo} onClick={() => editor.chain().focus().undo().run()}>
        <Icon><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11" /></Icon>
      </ToolButton>
      <ToolButton label="Refazer" disabled={!s.canRedo} onClick={() => editor.chain().focus().redo().run()}>
        <Icon><path d="m15 14 5-5-5-5" /><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5v0A5.5 5.5 0 0 0 9.5 20H13" /></Icon>
      </ToolButton>

      <Divider />

      <select
        aria-label="Estilo do parágrafo"
        value={s.block}
        onChange={(e) => setBlock(e.target.value)}
        className={`h-10 w-36 rounded-md bg-transparent px-2 text-sm text-slate-800 hover:bg-slate-300/60 sm:h-9 ${focusRing}`}
      >
        <option value="p">Texto normal</option>
        <option value="1">Título 1</option>
        <option value="2">Título 2</option>
        <option value="3">Título 3</option>
      </select>

      <Divider />

      <ToolButton label="Negrito (Ctrl+B)" active={s.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
        <span className="font-bold">B</span>
      </ToolButton>
      <ToolButton label="Itálico (Ctrl+I)" active={s.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <span className="font-serif italic">I</span>
      </ToolButton>
      <ToolButton label="Sublinhado (Ctrl+U)" active={s.underline} onClick={() => editor.chain().focus().toggleUnderline().run()}>
        <span className="underline">U</span>
      </ToolButton>
      <ToolButton label="Tachado" active={s.strike} onClick={() => editor.chain().focus().toggleStrike().run()}>
        <span className="line-through">S</span>
      </ToolButton>
      <ToolButton label="Inserir link" active={s.link} onClick={setLink}>
        <Icon><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></Icon>
      </ToolButton>

      <Divider />

      {aligns.map((a) => (
        <ToolButton
          key={a.value}
          label={a.label}
          active={s.align === a.value}
          onClick={() => editor.chain().focus().setTextAlign(a.value).run()}
        >
          <Icon>{a.path}</Icon>
        </ToolButton>
      ))}

      <Divider />

      <ToolButton label="Lista com marcadores" active={s.bullet} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        <Icon><path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M3 6h.01" /><path d="M3 12h.01" /><path d="M3 18h.01" /></Icon>
      </ToolButton>
      <ToolButton label="Lista numerada" active={s.ordered} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        <Icon><path d="M10 6h11" /><path d="M10 12h11" /><path d="M10 18h11" /><path d="M4 6h1v4" /><path d="M4 10h2" /><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" /></Icon>
      </ToolButton>
      <ToolButton label="Citação" active={s.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
        <span className="text-xl font-serif leading-none">“</span>
      </ToolButton>

      <Divider />

      <ToolButton
        label="Limpar formatação"
        onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
      >
        <Icon><path d="M4 7V4h16v3" /><path d="M5 20h6" /><path d="M13 4 8 20" /><path d="m15 15 5 5" /><path d="m20 15-5 5" /></Icon>
      </ToolButton>
    </div>
  );
}

export default function RichTextEditor({
  value,
  onChange,
  hasError = false,
  labelledBy,
  describedBy,
  editorRef,
}: Props) {
  const editor = useEditor({
    // Necessário no Next.js para evitar erro de hidratação (SSR).
    immediatelyRender: false,
    // Re-renderiza a cada mudança de seleção/texto para os botões ficarem atualizados.
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: { openOnClick: false },
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: value,
    editorProps: { attributes: editorAttributes(hasError, labelledBy, describedBy) },
    onUpdate: ({ editor }) => {
      // Editor vazio (ou só espaços) vira string vazia para a validação do formulário.
      onChange(editor.getText().trim() ? editor.getHTML() : "");
    },
  });

  const isEmpty = !editor || editor.getText().trim() === "";

  useEffect(() => {
    if (editorRef) editorRef.current = editor;
  }, [editor, editorRef]);

  useEffect(() => {
    editor?.setOptions({
      editorProps: { attributes: editorAttributes(hasError, labelledBy, describedBy) },
    });
  }, [editor, hasError, labelledBy, describedBy]);

  return (
    <div
      className={`overflow-hidden rounded-lg border bg-[#f9fbfd] ${
        hasError ? "border-red-400" : "border-emerald-800"
      }`}
    >
      <div className="p-2">
        <Toolbar editor={editor} />
      </div>

      <div className="px-2 pb-3 sm:px-4 sm:pb-4">
        <div className="relative border border-slate-300 bg-white px-5 py-6 shadow-sm sm:px-12 sm:py-10">
          {isEmpty && (
            <p aria-hidden className="pointer-events-none absolute left-5 top-8 text-slate-400 sm:left-12 sm:top-12">
              Escreva o conteúdo do post
            </p>
          )}
          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  );
}