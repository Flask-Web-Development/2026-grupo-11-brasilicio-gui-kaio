import type { Editor } from "@tiptap/react";
import type { IconType } from "react-icons";
import {
  LuAlignCenter,
  LuAlignJustify,
  LuAlignLeft,
  LuAlignRight,
  LuBold,
  LuEraser,
  LuItalic,
  LuLink,
  LuList,
  LuListOrdered,
  LuQuote,
  LuRedo2,
  LuStrikethrough,
  LuUnderline,
  LuUndo2,
} from "react-icons/lu";

import { promptLink } from "./prompts";

// Botões simples da barra: rótulo, ícone, o que fazem e quando ficam
// ativos (ex.: negrito ligado) ou desativados (ex.: nada para desfazer).
export type ToolbarItem = {
  label: string;
  icon: IconType;
  run: (editor: Editor) => void;
  isActive?: (editor: Editor) => boolean;
  isDisabled?: (editor: Editor) => boolean;
};

export const HISTORY_ITEMS: ToolbarItem[] = [
  {
    label: "Desfazer",
    icon: LuUndo2,
    run: (editor) => editor.chain().focus().undo().run(),
    isDisabled: (editor) => !editor.can().undo(),
  },
  {
    label: "Refazer",
    icon: LuRedo2,
    run: (editor) => editor.chain().focus().redo().run(),
    isDisabled: (editor) => !editor.can().redo(),
  },
];

export const FORMAT_ITEMS: ToolbarItem[] = [
  {
    label: "Negrito",
    icon: LuBold,
    run: (editor) => editor.chain().focus().toggleBold().run(),
    isActive: (editor) => editor.isActive("bold"),
  },
  {
    label: "Itálico",
    icon: LuItalic,
    run: (editor) => editor.chain().focus().toggleItalic().run(),
    isActive: (editor) => editor.isActive("italic"),
  },
  {
    label: "Sublinhado",
    icon: LuUnderline,
    run: (editor) => editor.chain().focus().toggleUnderline().run(),
    isActive: (editor) => editor.isActive("underline"),
  },
  {
    label: "Tachado",
    icon: LuStrikethrough,
    run: (editor) => editor.chain().focus().toggleStrike().run(),
    isActive: (editor) => editor.isActive("strike"),
  },
  {
    label: "Inserir link",
    icon: LuLink,
    run: promptLink,
    isActive: (editor) => editor.isActive("link"),
  },
];

const ALIGNMENTS = ["left", "center", "right", "justify"] as const;
type Alignment = (typeof ALIGNMENTS)[number];

// alinhamento do trecho atual ("left" quando nenhum foi escolhido)
const currentAlign = (editor: Editor): Alignment =>
  ALIGNMENTS.find((align) => editor.isActive({ textAlign: align })) ?? "left";

const alignItem = (
  label: string,
  icon: IconType,
  align: Alignment,
): ToolbarItem => ({
  label,
  icon,
  run: (editor) => editor.chain().focus().setTextAlign(align).run(),
  isActive: (editor) => currentAlign(editor) === align,
});

export const ALIGN_ITEMS: ToolbarItem[] = [
  alignItem("Alinhar à esquerda", LuAlignLeft, "left"),
  alignItem("Centralizar", LuAlignCenter, "center"),
  alignItem("Alinhar à direita", LuAlignRight, "right"),
  alignItem("Justificar", LuAlignJustify, "justify"),
];

export const LIST_ITEMS: ToolbarItem[] = [
  {
    label: "Lista com marcadores",
    icon: LuList,
    run: (editor) => editor.chain().focus().toggleBulletList().run(),
    isActive: (editor) => editor.isActive("bulletList"),
  },
  {
    label: "Lista numerada",
    icon: LuListOrdered,
    run: (editor) => editor.chain().focus().toggleOrderedList().run(),
    isActive: (editor) => editor.isActive("orderedList"),
  },
  {
    label: "Citação",
    icon: LuQuote,
    run: (editor) => editor.chain().focus().toggleBlockquote().run(),
    isActive: (editor) => editor.isActive("blockquote"),
  },
];

export const CLEAR_ITEMS: ToolbarItem[] = [
  {
    label: "Limpar formatação",
    icon: LuEraser,
    run: (editor) => editor.chain().focus().unsetAllMarks().clearNodes().run(),
  },
];
