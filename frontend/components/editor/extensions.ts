import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Image from "@tiptap/extension-image";
import Youtube from "@tiptap/extension-youtube";
import { TextStyle, FontFamily } from "@tiptap/extension-text-style";

// extensões do editor: formatação básica, links, alinhamento, fonte,
// imagens redimensionáveis e vídeos do YouTube (sem cookies)
export const createEditorExtensions = () => [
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
];
