import type { Editor } from "@tiptap/react";

import { focusRing } from "./styles";

const BLOCKS = [
  { value: "p", label: "Parágrafo" },
  { value: "1", label: "Título 1" },
  { value: "2", label: "Título 2" },
  { value: "3", label: "Título 3" },
];

// estilo do trecho onde está o cursor: parágrafo ("p") ou título 1 a 3
const currentBlock = (editor: Editor) =>
  editor.isActive("heading", { level: 1 })
    ? "1"
    : editor.isActive("heading", { level: 2 })
      ? "2"
      : editor.isActive("heading", { level: 3 })
        ? "3"
        : "p";

// seletor de parágrafo ou título
export default function BlockSelect({ editor }: { editor: Editor }) {
  function setBlock(value: string) {
    const chain = editor.chain().focus();
    if (value === "p") {
      chain.setParagraph().run();
    } else {
      chain.setHeading({ level: Number(value) as 1 | 2 | 3 }).run();
    }
  }

  return (
    <select
      aria-label="Estilo do parágrafo"
      value={currentBlock(editor)}
      onChange={(e) => setBlock(e.target.value)}
      className={`h-9 max-w-32 cursor-pointer rounded-lg bg-transparent px-2 text-sm transition-colors duration-150 hover:bg-slate-200 active:bg-slate-300 disabled:cursor-not-allowed ${focusRing}`}
    >
      {BLOCKS.map((block) => (
        <option key={block.value} value={block.value}>
          {block.label}
        </option>
      ))}
    </select>
  );
}
