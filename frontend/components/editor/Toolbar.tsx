import { useState } from "react";
import type { Editor } from "@tiptap/react";
import {
  LuCaptions,
  LuImage,
  LuImageUp,
  LuLink,
  LuYoutube,
} from "react-icons/lu";

import { pickImageFile } from "@/lib/imageUpload";

import BlockSelect from "./BlockSelect";
import FontSelect from "./FontSelect";
import ToolButton from "./ToolButton";
import ToolbarDivider from "./ToolbarDivider";
import ImageAltDialog from "./dialogs/ImageAltDialog";
import ImageUrlDialog from "./dialogs/ImageUrlDialog";
import LinkDialog from "./dialogs/LinkDialog";
import UploadImageDialog from "./dialogs/UploadImageDialog";
import YoutubeDialog from "./dialogs/YoutubeDialog";
import {
  ALIGN_ITEMS,
  CLEAR_ITEMS,
  FORMAT_ITEMS,
  HISTORY_ITEMS,
  LIST_ITEMS,
  type ToolbarItem,
} from "./toolbarItems";

// janela aberta no momento (link, imagem, vídeo)
type OpenDialog =
  | { kind: "link" }
  | { kind: "imageUrl" }
  | { kind: "imageAlt" }
  | { kind: "youtube" }
  | { kind: "upload"; file: File; previewUrl: string }
  | null;

// barra de formatação: histórico, estilo, fonte, formatação, link, alinhamento,
// listas, mídia (imagem e YouTube) e limpar formatação
export default function Toolbar({ editor }: { editor: Editor | null }) {
  const [dialog, setDialog] = useState<OpenDialog>(null);

  if (!editor) return <div className="h-12" />;

  const closeDialog = () => {
    if (dialog?.kind === "upload") URL.revokeObjectURL(dialog.previewUrl);
    setDialog(null);
  };

  // imagem do computador: escolhe o arquivo e abre a janela com a prévia
  const chooseImageFile = async () => {
    const file = await pickImageFile();
    if (file) {
      setDialog({ kind: "upload", file, previewUrl: URL.createObjectURL(file) });
    }
  };

  const insertImage = (src: string, alt: string) => {
    editor.chain().focus().setImage({ src, alt }).run();
    closeDialog();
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

  // ao fechar qualquer janela, o foco volta para o texto
  const editorElement = dialog ? editor.view.dom : null;

  return (
    <>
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
        <ToolButton
          label="Inserir link"
          active={editor.isActive("link")}
          onClick={() => setDialog({ kind: "link" })}
        >
          <LuLink size={19} />
        </ToolButton>
        <ToolbarDivider />

        {renderItems(ALIGN_ITEMS)}
        <ToolbarDivider />

        {renderItems(LIST_ITEMS)}
        <ToolbarDivider />

        <ToolButton
          label="Inserir imagem por URL"
          onClick={() => setDialog({ kind: "imageUrl" })}
        >
          <LuImage size={19} />
        </ToolButton>
        <ToolButton label="Enviar imagem do computador" onClick={chooseImageFile}>
          <LuImageUp size={19} />
        </ToolButton>
        <ToolButton
          label="Texto alternativo da imagem selecionada"
          disabled={!editor.isActive("image")}
          onClick={() => setDialog({ kind: "imageAlt" })}
        >
          <LuCaptions size={19} />
        </ToolButton>
        <ToolButton
          label="Inserir vídeo do YouTube"
          onClick={() => setDialog({ kind: "youtube" })}
        >
          <LuYoutube size={19} />
        </ToolButton>
        <ToolbarDivider />

        {renderItems(CLEAR_ITEMS)}
      </div>

      {dialog?.kind === "link" && (
        <LinkDialog
          currentHref={editor.getAttributes("link").href ?? ""}
          onApply={(href) => {
            const chain = editor.chain().focus().extendMarkRange("link");
            if (href) chain.setLink({ href }).run();
            else chain.unsetLink().run();
            closeDialog();
          }}
          onCancel={closeDialog}
          returnFocusTo={editorElement}
        />
      )}

      {dialog?.kind === "imageUrl" && (
        <ImageUrlDialog
          onInsert={insertImage}
          onCancel={closeDialog}
          returnFocusTo={editorElement}
        />
      )}

      {dialog?.kind === "upload" && (
        <UploadImageDialog
          file={dialog.file}
          previewUrl={dialog.previewUrl}
          onInsert={insertImage}
          onCancel={closeDialog}
          returnFocusTo={editorElement}
        />
      )}

      {dialog?.kind === "imageAlt" && (
        <ImageAltDialog
          src={editor.getAttributes("image").src ?? ""}
          currentAlt={editor.getAttributes("image").alt ?? ""}
          onSave={(alt) => {
            editor.chain().focus().updateAttributes("image", { alt }).run();
            closeDialog();
          }}
          onCancel={closeDialog}
          returnFocusTo={editorElement}
        />
      )}

      {dialog?.kind === "youtube" && (
        <YoutubeDialog
          onInsert={(src) => {
            editor.commands.setYoutubeVideo({ src, width: 640, height: 360 });
            closeDialog();
          }}
          onCancel={closeDialog}
          returnFocusTo={editorElement}
        />
      )}
    </>
  );
}
