import type { Editor } from "@tiptap/react";
import { LuCaptions, LuImage, LuImageUp, LuYoutube } from "react-icons/lu";

import { useImageUpload } from "@/hooks/useImageUpload";

import { pickImageFile } from "@/lib/imageUpload";

import BlockSelect from "./BlockSelect";
import FontSelect from "./FontSelect";
import ToolButton from "./ToolButton";
import ToolbarDivider from "./ToolbarDivider";
import {
  askAlt,
  promptImageAlt,
  promptImageUrl,
  promptYoutube,
} from "./prompts";
import {
  ALIGN_ITEMS,
  CLEAR_ITEMS,
  FORMAT_ITEMS,
  HISTORY_ITEMS,
  LIST_ITEMS,
  type ToolbarItem,
} from "./toolbarItems";

// barra de formatação: histórico, estilo, fonte, formatação, alinhamento,
// listas, mídia (imagem e YouTube) e limpar formatação
export default function Toolbar({ editor }: { editor: Editor | null }) {
  const { uploading, upload } = useImageUpload((message) =>
    window.alert(message),
  );

  if (!editor) return <div className="h-12" />;

  // imagem do computador: pergunta o texto alternativo antes de enviar
  const uploadAndInsertImage = async () => {
    const file = await pickImageFile();
    if (!file) return;
    const alt = askAlt();
    const image = await upload(file);
    if (image) editor.chain().focus().setImage({ src: image.path, alt }).run();
  };

  const renderItems = (items: ToolbarItem[]) =>
    items.map((item) => (
      <ToolButton
        key={item.label}
        label={item.label}
        active={item.isActive?.(editor)}
        disabled={item.isDisabled?.(editor)}
        onClick={() => item.run(editor)}
      >
        <item.icon size={19} />
      </ToolButton>
    ));

  return (
    <div
      role="toolbar"
      aria-label="Formatação do texto"
      className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-2 text-slate-700"
    >
      {renderItems(HISTORY_ITEMS)}
      <ToolbarDivider />

      <BlockSelect editor={editor} />
      <FontSelect editor={editor} />
      <ToolbarDivider />

      {renderItems(FORMAT_ITEMS)}
      <ToolbarDivider />

      {renderItems(ALIGN_ITEMS)}
      <ToolbarDivider />

      {renderItems(LIST_ITEMS)}
      <ToolbarDivider />

      <ToolButton
        label="Inserir imagem por URL"
        onClick={() => promptImageUrl(editor)}
      >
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
        disabled={!editor.isActive("image")}
        onClick={() => promptImageAlt(editor)}
      >
        <LuCaptions size={19} />
      </ToolButton>
      <ToolButton
        label="Inserir vídeo do YouTube"
        onClick={() => promptYoutube(editor)}
      >
        <LuYoutube size={19} />
      </ToolButton>
      <ToolbarDivider />

      {renderItems(CLEAR_ITEMS)}
    </div>
  );
}
