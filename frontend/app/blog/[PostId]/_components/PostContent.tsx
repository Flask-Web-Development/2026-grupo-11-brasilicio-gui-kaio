import { reading } from "@/lib/fonts";
import { sanitizePostHtml } from "@/lib/sanitize";

// Estilo do HTML do TipTap na página pública. O Tailwind zera listas e títulos,
// então eles são restaurados aqui; imagens e vídeos nunca passam da largura.
const contentClass = [
  "[&_p]:my-4",
  "[&_h1]:mt-8 [&_h1]:mb-3 [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:text-green-950",
  "[&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-green-950",
  "[&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-green-950",
  "[&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6",
  "[&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6",
  "[&_blockquote]:my-6 [&_blockquote]:border-l-4 [&_blockquote]:border-slate-300 [&_blockquote]:pl-4 [&_blockquote]:text-slate-600",
  "[&_a]:rounded-sm [&_a]:text-green-800 [&_a]:underline [&_a]:underline-offset-2 [&_a]:transition-colors [&_a]:duration-150 [&_a:hover]:bg-green-50 [&_a:hover]:text-green-950 [&_a:active]:bg-green-100",
  // imagens: respeitam a largura escolhida no editor, mas nunca estouram a coluna
  "[&_img]:inline-block [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-lg [&_img]:align-middle",
  // vídeo do YouTube: ocupa a largura toda em 16:9 (o iframe vem com 640x360 fixo)
  "[&_div[data-youtube-video]]:my-6",
  "[&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full [&_iframe]:rounded-xl",
].join(" ");

// corpo do post: HTML do editor, sempre sanitizado antes de ir para a tela
export default function PostContent({ html }: { html: string }) {
  return (
    <div
      className={`${reading.className} ${contentClass} max-w-prose text-lg leading-8 text-slate-700 sm:text-xl sm:leading-9`}
      dangerouslySetInnerHTML={{ __html: sanitizePostHtml(html) }}
    />
  );
}
