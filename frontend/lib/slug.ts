// "Feira de Ciências 2026!" -> "feira-de-ciencias-2026"
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// slug válido: só letras minúsculas, números e hífen (ex.: "aviso-da-matricula-2026")
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const isValidSlug = (value: string) => SLUG_PATTERN.test(value);

// Posts ficam em /<slug>, então o slug não pode ser o nome de uma rota do site.
// Mesma lista do backend (backend/services/post_service.py, RESERVED_SLUGS):
// ao criar uma rota nova em app/, acrescente o nome nas duas.
export const RESERVED_SLUGS = [
  "admin",
  "api",
  "auth",
  "blog",
  "ouvidoria",
  "privacidade",
] as const;

export const isReservedSlug = (value: string) =>
  (RESERVED_SLUGS as readonly string[]).includes(value);

// usada enquanto a pessoa digita/cola: remove acentos, troca espaços por hífen,
// descarta qualquer outro caractere e evita hífens repetidos.
// Não apara hífens das pontas, senão não dá para digitar "meu-post" letra a letra.
export function sanitizeSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // acentos: "ç" → "c", "ã" → "a"
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-{2,}/g, "-");
}

// usada ao sair do campo, ao gerar do título e ao enviar: também remove hífens das pontas
export const finalizeSlug = (value: string) =>
  sanitizeSlug(value).replace(/^-+|-+$/g, "");
