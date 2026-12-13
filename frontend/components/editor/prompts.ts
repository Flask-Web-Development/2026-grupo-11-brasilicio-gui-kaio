import type { Editor } from "@tiptap/react";

import { parseImageSrc } from "@/lib/imageUpload";
import { toHttpUrl, toYoutubeUrl } from "@/lib/urls";

// Ações da barra que perguntam algo à pessoa (window.prompt) antes de mexer no texto.

// Texto alternativo: lido por leitores de tela no lugar da imagem.
// Cancelar ou deixar vazio = imagem decorativa (alt="").
export const askAlt = (current = "") =>
  (
    window.prompt(
      "Descreva a imagem para quem não pode vê-la (deixe vazio se for só decorativa):",
      current,
    ) ?? current
  ).trim();

// link no texto selecionado; endereço vazio remove o link
export function promptLink(editor: Editor) {
  const previous = editor.getAttributes("link").href ?? "";
  const input = window.prompt("Endereço do link:", previous || "https://");
  if (input === null) return;

  const url = input.trim();
  if (!url) {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    return;
  }

  const href = toHttpUrl(url);
  if (!href) {
    window.alert("Informe um endereço válido.");
    return;
  }
  editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
}

// imagem por endereço: http(s) ou o path de uma imagem da galeria (/api/backend/images/...)
export function promptImageUrl(editor: Editor) {
  const input = window.prompt(
    "URL da imagem (ou endereço copiado da Galeria de imagens):",
  );
  if (!input) return;

  const src = parseImageSrc(input);
  if (!src) {
    window.alert("Informe uma URL de imagem válida.");
    return;
  }
  editor.chain().focus().setImage({ src, alt: askAlt() }).run();
}

// texto alternativo da imagem selecionada (clique na imagem antes)
export function promptImageAlt(editor: Editor) {
  const current = editor.getAttributes("image").alt ?? "";
  editor
    .chain()
    .focus()
    .updateAttributes("image", { alt: askAlt(current) })
    .run();
}

export function promptYoutube(editor: Editor) {
  const input = window.prompt("Cole o link do vídeo do YouTube:");
  if (!input) return;

  const src = toYoutubeUrl(input);
  if (!src) {
    window.alert("Informe um link válido do YouTube.");
    return;
  }
  editor.commands.setYoutubeVideo({ src, width: 640, height: 360 });
}
