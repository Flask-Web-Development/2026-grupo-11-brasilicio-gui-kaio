// Endereços digitados no editor de texto.

// link: aceita "site.com" (completa com https://); null se não for http(s) válido
export function toHttpUrl(input: string): string | null {
  try {
    const url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

// vídeo do YouTube (youtube.com, m.youtube.com ou youtu.be); null se não for
export function toYoutubeUrl(input: string): string | null {
  try {
    const url = new URL(input.trim());
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    return ["youtube.com", "m.youtube.com", "youtu.be"].includes(host)
      ? url.href
      : null;
  } catch {
    return null;
  }
}
