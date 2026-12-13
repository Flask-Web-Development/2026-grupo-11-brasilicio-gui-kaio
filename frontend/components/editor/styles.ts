export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-400";

// "folha" de edição: o Tailwind zera listas e títulos, então eles são restaurados aqui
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

// atributos da área editável (acessibilidade + estilo)
export const editorAttributes = (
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
