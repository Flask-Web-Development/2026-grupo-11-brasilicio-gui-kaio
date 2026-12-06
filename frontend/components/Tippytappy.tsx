"use client";

import { useEffect, useState, type ReactNode } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";

import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Image from "@tiptap/extension-image";
import Youtube from "@tiptap/extension-youtube";
import { TextStyle, FontFamily } from "@tiptap/extension-text-style";

import {
  LuUndo2,
  LuRedo2,
  LuBold,
  LuItalic,
  LuUnderline,
  LuStrikethrough,
  LuLink,
  LuAlignLeft,
  LuAlignCenter,
  LuAlignRight,
  LuAlignJustify,
  LuList,
  LuListOrdered,
  LuQuote,
  LuEraser,
  LuImage,
  LuImageUp,
  LuCaptions,
  LuYoutube,
} from "react-icons/lu";

import {
  parseImageSrc,
  pickImageFile,
  uploadImageFile,
} from "@/lib/imageUpload";

type Props = {
  value: string;
  onChange: (html: string) => void;
  hasError?: boolean;
  labelledBy?: string;
  describedBy?: string;
  editorRef?: { current: Editor | null };
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-400";

const fonts = [
  { label: "Padrão", value: "" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Times New Roman", value: "'Times New Roman', serif" },
  { label: "Verdana", value: "Verdana, sans-serif" },
  { label: "Courier New", value: "'Courier New', monospace" },
];

const pageClass = [
  "min-h-[24rem] w-full outline-none leading-relaxed text-slate-900",
  "[&_p]:my-2",
  "[&_h1]:mt-6 [&_h1]:mb-2 [&_h1]:text-3xl [&_h1]:font-bold",
  "[&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-2xl [&_h2]:font-bold",
  "[&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:text-xl [&_h3]:font-semibold",
  "[&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6",
  "[&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6",
  "[&_blockquote]:my-3 [&_blockquote]:border-l-4 [&_blockquote]:border-slate-300 [&_blockquote]:pl-4 [&_blockquote]:text-slate-600",
  "[&_a]:text-blue-700 [&_a]:underline",
  "[&_img]:my-0 [&_img]:max-w-none [&_img]:h-auto [&_img]:object-contain",
  "[&_.tiptap-youtube]:my-5",
  "[&_iframe]:max-w-full",
].join(" ");

const editorAttributes = (
  hasError: boolean,
  labelledBy?: string,
  describedBy?: string,
) => ({
  id: "post-content",
  role: "textbox",
  "aria-multiline": "true",
  "aria-invalid": String(hasError),
  ...(labelledBy ? { "aria-labelledby": labelledBy } : {}),
  ...(describedBy ? { "aria-describedby": describedBy } : {}),
  class: pageClass,
});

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
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-300/70 disabled:cursor-not-allowed disabled:opacity-40 ${
        active ? "bg-amber-200 text-green-950" : ""
      } ${focusRing}`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-slate-300" />;
}

// Texto alternativo: lido por leitores de tela no lugar da imagem.
// Cancelar ou deixar vazio = imagem decorativa (alt="").
const askAlt = (current = "") =>
  (
    window.prompt(
      "Descreva a imagem para quem não pode vê-la (deixe vazio se for só decorativa):",
      current,
    ) ?? current
  ).trim();

function Toolbar({ editor }: { editor: Editor | null }) {
  const [uploading, setUploading] = useState(false);

  if (!editor) return <div className="h-12" />;

  const active = {
    bold: editor.isActive("bold"),
    italic: editor.isActive("italic"),
    underline: editor.isActive("underline"),
    strike: editor.isActive("strike"),
    link: editor.isActive("link"),
    bullet: editor.isActive("bulletList"),
    ordered: editor.isActive("orderedList"),
    quote: editor.isActive("blockquote"),
    image: editor.isActive("image"),

    block: editor.isActive("heading", { level: 1 })
      ? "1"
      : editor.isActive("heading", { level: 2 })
        ? "2"
        : editor.isActive("heading", { level: 3 })
          ? "3"
          : "p",

    align:
      ["left", "center", "right", "justify"].find((a) =>
        editor.isActive({ textAlign: a }),
      ) ?? "left",

    font: editor.getAttributes("textStyle").fontFamily ?? "",

    canUndo: editor.can().undo(),
    canRedo: editor.can().redo(),
  };

  const setBlock = (value: string) => {
    const chain = editor.chain().focus();

    if (value === "p") {
      chain.setParagraph().run();
    } else {
      chain
        .setHeading({
          level: Number(value) as 1 | 2 | 3,
        })
        .run();
    }
  };

  const setLink = () => {
    const previous = editor.getAttributes("link").href ?? "";

    const input = window.prompt("Endereço do link:", previous || "https://");

    if (input === null) return;

    const url = input.trim();

    if (!url) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    try {
      const parsed = new URL(
        /^https?:\/\//i.test(url) ? url : `https://${url}`,
      );

      if (!["http:", "https:"].includes(parsed.protocol)) {
        throw new Error("URL inválida");
      }

      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: parsed.href })
        .run();
    } catch {
      window.alert("Informe um endereço válido.");
    }
  };

  const insertImage = () => {
    const input = window.prompt(
      "URL da imagem (ou endereço copiado da Galeria de imagens):",
    );

    if (!input) return;

    // aceita http(s) ou o path de uma imagem enviada (/api/backend/images/...)
    const src = parseImageSrc(input);
    if (!src) {
      window.alert("Informe uma URL de imagem válida.");
      return;
    }

    editor.chain().focus().setImage({ src, alt: askAlt() }).run();
  };

  // edita o texto alternativo da imagem selecionada (clique na imagem antes)
  const editImageAlt = () => {
    const current = editor.getAttributes("image").alt ?? "";
    editor
      .chain()
      .focus()
      .updateAttributes("image", { alt: askAlt(current) })
      .run();
  };

  const uploadAndInsertImage = async () => {
    const file = await pickImageFile();
    if (!file) return;
    const alt = askAlt();

    setUploading(true);
    try {
      const src = await uploadImageFile(file);
      editor.chain().focus().setImage({ src, alt }).run();
    } catch (e) {
      window.alert(
        e instanceof Error ? e.message : "Falha ao enviar a imagem.",
      );
    } finally {
      setUploading(false);
    }
  };

  const insertYoutube = () => {
    const input = window.prompt("Cole o link do vídeo do YouTube:");

    if (!input) return;

    try {
      const url = new URL(input.trim());

      const host = url.hostname.toLowerCase().replace(/^www\./, "");

      if (!["youtube.com", "m.youtube.com", "youtu.be"].includes(host)) {
        throw new Error("Link inválido");
      }

      editor.commands.setYoutubeVideo({
        src: url.href,
        width: 640,
        height: 360,
      });
    } catch {
      window.alert("Informe um link válido do YouTube.");
    }
  };

  return (
    <div
      role="toolbar"
      aria-label="Formatação do texto"
      className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-2 text-slate-700"
    >
      {/* Histórico */}

      <ToolButton
        label="Desfazer"
        disabled={!active.canUndo}
        onClick={() => editor.chain().focus().undo().run()}
      >
        <LuUndo2 size={19} />
      </ToolButton>

      <ToolButton
        label="Refazer"
        disabled={!active.canRedo}
        onClick={() => editor.chain().focus().redo().run()}
      >
        <LuRedo2 size={19} />
      </ToolButton>

      <Divider />

      {/* Estilo */}

      <select
        aria-label="Estilo do parágrafo"
        value={active.block}
        onChange={(e) => setBlock(e.target.value)}
        className={`h-9 max-w-32 rounded-lg bg-transparent px-2 text-sm hover:bg-slate-200 ${focusRing}`}
      >
        <option value="p">Parágrafo</option>
        <option value="1">Título 1</option>
        <option value="2">Título 2</option>
        <option value="3">Título 3</option>
      </select>

      {/* Fonte */}

      <select
        aria-label="Fonte do texto"
        value={active.font}
        onChange={(e) => {
          const value = e.target.value;

          if (value) {
            editor.chain().focus().setFontFamily(value).run();
          } else {
            editor.chain().focus().unsetFontFamily().run();
          }
        }}
        className={`h-9 max-w-40 rounded-lg bg-transparent px-2 text-sm hover:bg-slate-200 ${focusRing}`}
      >
        {fonts.map((font) => (
          <option key={font.label} value={font.value}>
            {font.label}
          </option>
        ))}
      </select>

      <Divider />

      {/* Formatação */}

      <ToolButton
        label="Negrito"
        active={active.bold}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <LuBold size={19} />
      </ToolButton>

      <ToolButton
        label="Itálico"
        active={active.italic}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <LuItalic size={19} />
      </ToolButton>

      <ToolButton
        label="Sublinhado"
        active={active.underline}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      >
        <LuUnderline size={19} />
      </ToolButton>

      <ToolButton
        label="Tachado"
        active={active.strike}
        onClick={() => editor.chain().focus().toggleStrike().run()}
      >
        <LuStrikethrough size={19} />
      </ToolButton>

      <ToolButton label="Inserir link" active={active.link} onClick={setLink}>
        <LuLink size={19} />
      </ToolButton>

      <Divider />

      {/* Alinhamento */}

      <ToolButton
        label="Alinhar à esquerda"
        active={active.align === "left"}
        onClick={() => editor.chain().focus().setTextAlign("left").run()}
      >
        <LuAlignLeft size={19} />
      </ToolButton>

      <ToolButton
        label="Centralizar"
        active={active.align === "center"}
        onClick={() => editor.chain().focus().setTextAlign("center").run()}
      >
        <LuAlignCenter size={19} />
      </ToolButton>

      <ToolButton
        label="Alinhar à direita"
        active={active.align === "right"}
        onClick={() => editor.chain().focus().setTextAlign("right").run()}
      >
        <LuAlignRight size={19} />
      </ToolButton>

      <ToolButton
        label="Justificar"
        active={active.align === "justify"}
        onClick={() => editor.chain().focus().setTextAlign("justify").run()}
      >
        <LuAlignJustify size={19} />
      </ToolButton>

      <Divider />

      {/* Listas */}

      <ToolButton
        label="Lista com marcadores"
        active={active.bullet}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        <LuList size={19} />
      </ToolButton>

      <ToolButton
        label="Lista numerada"
        active={active.ordered}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <LuListOrdered size={19} />
      </ToolButton>

      <ToolButton
        label="Citação"
        active={active.quote}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      >
        <LuQuote size={19} />
      </ToolButton>

      <Divider />

      {/* Mídia */}

      <ToolButton label="Inserir imagem por URL" onClick={insertImage}>
        <LuImage size={19} />
      </ToolButton>

      <ToolButton
        label={uploading ? "Enviando imagem..." : "Enviar imagem do computador"}
        disabled={uploading}
        onClick={uploadAndInsertImage}
      >
        <LuImageUp size={19} />
      </ToolButton>

      <ToolButton
        label="Texto alternativo da imagem selecionada"
        disabled={!active.image}
        onClick={editImageAlt}
      >
        <LuCaptions size={19} />
      </ToolButton>

      <ToolButton label="Inserir vídeo do YouTube" onClick={insertYoutube}>
        <LuYoutube size={19} />
      </ToolButton>

      <Divider />

      {/* Limpar */}

      <ToolButton
        label="Limpar formatação"
        onClick={() =>
          editor.chain().focus().unsetAllMarks().clearNodes().run()
        }
      >
        <LuEraser size={19} />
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
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,

    extensions: [
      StarterKit.configure({
        link: {
          openOnClick: false,
        },
      }),

      TextAlign.configure({
        types: ["heading", "paragraph", "youtube"],
      }),

      TextStyle,
      FontFamily.configure({
        types: ["textStyle"],
      }),

      Image.configure({
        inline: true,
        allowBase64: false,
        resize: {
          enabled: true,
          minWidth: 100,
          minHeight: 100,
          alwaysPreserveAspectRatio: true,
        },
      }),

      Youtube.configure({
        controls: true,
        nocookie: true,
        width: 640,
        height: 360,
        allowFullscreen: true,
      }),
    ],

    content: value,

    editorProps: {
      attributes: editorAttributes(hasError, labelledBy, describedBy),
    },

    onUpdate: ({ editor }) => {
      // Também permite documentos contendo apenas imagens ou vídeos.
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
      {/* Toolbar */}

      <div className="sticky md:top-[3rem] top-[4rem] z-50 border-b border-slate-200 bg-white p-2 shadow-sm">
        <Toolbar editor={editor} />
      </div>

      {/* Área de edição */}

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
