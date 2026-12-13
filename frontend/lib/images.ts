import { UPLOADED_IMAGE_PREFIX } from "@/lib/imageUpload";

import type { Image } from "@/types/image";

// "https://site.com/pasta/foto%20um.png?x=1" -> "foto um.png"
// Imagens enviadas não guardam o nome original (o path termina em ".../content").
export function imageFileName(path: string) {
  if (path.startsWith(UPLOADED_IMAGE_PREFIX)) return "Imagem enviada";
  const last = path.split("?")[0].split("/").filter(Boolean).pop() ?? path;
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
}

// A galeria mostra só imagens enviadas por upload. Imagens externas (URL colada
// na capa ou no editor) não pertencem ao sistema: apagar o registro delas não
// tira a imagem dos posts, então não faz sentido gerenciá-las aqui.
export const onlyUploaded = (list: Image[]) =>
  list.filter((image) => image.path.startsWith(UPLOADED_IMAGE_PREFIX));
