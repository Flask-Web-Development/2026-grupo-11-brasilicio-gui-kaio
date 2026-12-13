import type { Editor } from "@tiptap/react";

import { focusRing } from "./styles";

const FONTS = [
  { label: "Padrão", value: "" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Times New Roman", value: "'Times New Roman', serif" },
  { label: "Verdana", value: "Verdana, sans-serif" },
  { label: "Courier New", value: "'Courier New', monospace" },
];

// seletor de fonte do texto ("Padrão" tira a fonte escolhida)
export default function FontSelect({ editor }: { editor: Editor }) {
  function setFont(value: string) {
    if (value) {
      editor.chain().focus().setFontFamily(value).run();
    } else {
      editor.chain().focus().unsetFontFamily().run();
    }
  }

  return (
    <select
      aria-label="Fonte do texto"
      value={editor.getAttributes("textStyle").fontFamily ?? ""}
      onChange={(e) => setFont(e.target.value)}
      className={`h-9 max-w-40 cursor-pointer rounded-lg bg-transparent px-2 text-sm transition-colors duration-150 hover:bg-slate-200 active:bg-slate-300 disabled:cursor-not-allowed ${focusRing}`}
    >
      {FONTS.map((font) => (
        <option key={font.label} value={font.value}>
          {font.label}
        </option>
      ))}
    </select>
  );
}
