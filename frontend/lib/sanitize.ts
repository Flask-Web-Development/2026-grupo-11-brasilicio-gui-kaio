import DOMPurify from "dompurify";

// O conteúdo dos posts é HTML gerado pelo TipTap. Sanitiza antes de renderizar e
// só deixa passar <iframe> de vídeo do YouTube (o resto dos iframes é removido).
// Roda no navegador: o DOMPurify precisa do DOM.
let youtubeHookAdded = false;

export function sanitizePostHtml(html: string) {
  if (!youtubeHookAdded) {
    DOMPurify.addHook("afterSanitizeAttributes", (node: Node) => {
      if (
        node instanceof HTMLIFrameElement &&
        !/^https:\/\/(www\.)?youtube(-nocookie)?\.com\/embed\//.test(
          node.getAttribute("src") ?? "",
        )
      ) {
        node.remove();
      }
    });
    youtubeHookAdded = true;
  }
  return DOMPurify.sanitize(html, {
    ADD_TAGS: ["iframe"],
    ADD_ATTR: ["allow", "allowfullscreen", "frameborder"],
  });
}
