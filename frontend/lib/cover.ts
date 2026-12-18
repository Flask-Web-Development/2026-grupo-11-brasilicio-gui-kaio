import type { CSSProperties } from "react";

// Formato e enquadramento da capa de um post:
// formato (largura / altura, 0.5-2);
// ponto de foco (em % da imagem, 0-100);
// zoom (1-3);
// Fica salvo no post (backend: vínculo THUMBNAIL), não na imagem; a imagem original não muda e continua inteira no corpo do post e na galeria.
export type CoverCrop = { x: number; y: number; zoom: number; aspect: number };

export const DEFAULT_COVER_ASPECT = 16 / 9;
export const MIN_COVER_ASPECT = 0.5; // retrato mais alto aceito (1:2)
export const MAX_COVER_ASPECT = 2; // paisagem mais larga aceita (2:1)

export const DEFAULT_COVER_CROP: CoverCrop = {
  x: 50,
  y: 50,
  zoom: 1,
  aspect: DEFAULT_COVER_ASPECT,
};
export const MAX_COVER_ZOOM = 3;

// formatos oferecidos no formulário; "original" usa a proporção da própria imagem
export const COVER_FORMATS = [
  { value: "16:9", label: "Paisagem 16:9", aspect: 16 / 9 },
  { value: "4:3", label: "4:3", aspect: 4 / 3 },
  { value: "1:1", label: "Quadrado", aspect: 1 },
  { value: "4:5", label: "Retrato 4:5", aspect: 4 / 5 },
  { value: "original", label: "Original", aspect: null },
] as const;

export type CoverFormat = (typeof COVER_FORMATS)[number]["value"];

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const round = (value: number, digits: number) =>
  Math.round(value * 10 ** digits) / 10 ** digits;

// proporção dentro dos limites aceitos pelo backend
export const clampAspect = (aspect: number) =>
  round(clamp(aspect, MIN_COVER_ASPECT, MAX_COVER_ASPECT), 4);

// mantém os valores dentro dos limites aceitos pelo backend (e sem casas demais)
export const clampCrop = ({ x, y, zoom, aspect }: CoverCrop): CoverCrop => ({
  x: round(clamp(x, 0, 100), 1),
  y: round(clamp(y, 0, 100), 1),
  zoom: round(clamp(zoom, 1, MAX_COVER_ZOOM), 2),
  aspect: clampAspect(aspect),
});

// formato escolhido a partir da proporção salva: um dos fixos ou "original".
// (Se a imagem original já tiver um formato fixo, mostra esse formato.)
export const coverFormatOf = (aspect: number): CoverFormat =>
  COVER_FORMATS.find(
    (f) => f.aspect !== null && Math.abs(f.aspect - aspect) < 0.005,
  )?.value ?? "original";

type WithCrop = {
  thumbnail_focus_x?: number | null;
  thumbnail_focus_y?: number | null;
  thumbnail_zoom?: number | null;
  thumbnail_aspect?: number | null;
};

// formato e enquadramento salvos no post (null = padrão: 16:9, centro, sem zoom)
export const coverCrop = (post: WithCrop): CoverCrop => ({
  x: post.thumbnail_focus_x ?? DEFAULT_COVER_CROP.x,
  y: post.thumbnail_focus_y ?? DEFAULT_COVER_CROP.y,
  zoom: post.thumbnail_zoom ?? DEFAULT_COVER_CROP.zoom,
  aspect: post.thumbnail_aspect ?? DEFAULT_COVER_CROP.aspect,
});

// foco no centro e sem zoom (o formato não conta: "Centralizar" o mantém)
export const isCenteredCrop = (crop: CoverCrop) =>
  crop.x === DEFAULT_COVER_CROP.x &&
  crop.y === DEFAULT_COVER_CROP.y &&
  crop.zoom === DEFAULT_COVER_CROP.zoom;

// Estilo da <img> (com object-cover) dentro de uma caixa com overflow-hidden:
// object-position escolhe a parte visível e o zoom cresce a partir do ponto de
// foco, que fica no mesmo lugar em qualquer tamanho de caixa.
export const coverImageStyle = ({ x, y, zoom }: CoverCrop): CSSProperties => ({
  objectPosition: `${x}% ${y}%`,
  transform: zoom === 1 ? undefined : `scale(${zoom})`,
  transformOrigin: `${x}% ${y}%`,
});
