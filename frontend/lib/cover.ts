import type { CSSProperties } from "react";

// Enquadramento da capa de um post: ponto de foco (em % da imagem, 0-100) e
// zoom (1-3). Fica salvo no post (backend: vínculo THUMBNAIL), não na imagem;
// a imagem original não muda e continua inteira no corpo do post e na galeria.
export type CoverCrop = { x: number; y: number; zoom: number };

export const DEFAULT_COVER_CROP: CoverCrop = { x: 50, y: 50, zoom: 1 };
export const MAX_COVER_ZOOM = 3;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const round = (value: number, digits: number) =>
  Math.round(value * 10 ** digits) / 10 ** digits;

// mantém os valores dentro dos limites aceitos pelo backend (e sem casas demais)
export const clampCrop = ({ x, y, zoom }: CoverCrop): CoverCrop => ({
  x: round(clamp(x, 0, 100), 1),
  y: round(clamp(y, 0, 100), 1),
  zoom: round(clamp(zoom, 1, MAX_COVER_ZOOM), 2),
});

type WithCrop = {
  thumbnail_focus_x?: number | null;
  thumbnail_focus_y?: number | null;
  thumbnail_zoom?: number | null;
};

// enquadramento salvo no post (null = padrão: centro, sem zoom)
export const coverCrop = (post: WithCrop): CoverCrop => ({
  x: post.thumbnail_focus_x ?? DEFAULT_COVER_CROP.x,
  y: post.thumbnail_focus_y ?? DEFAULT_COVER_CROP.y,
  zoom: post.thumbnail_zoom ?? DEFAULT_COVER_CROP.zoom,
});

export const isDefaultCrop = (crop: CoverCrop) =>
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
