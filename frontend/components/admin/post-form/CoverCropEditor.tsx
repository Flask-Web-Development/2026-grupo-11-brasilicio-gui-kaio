import { useRef, type KeyboardEvent, type PointerEvent } from "react";

import {
  clampCrop,
  coverImageStyle,
  DEFAULT_COVER_CROP,
  isDefaultCrop,
  MAX_COVER_ZOOM,
  type CoverCrop,
} from "@/lib/cover";
import { ui } from "@/lib/ui";

type CoverCropEditorProps = {
  src: string;
  crop: CoverCrop;
  onChange: (crop: CoverCrop) => void;
  onError: () => void; // a imagem não carregou
};

// passo das setas do teclado, em % da imagem
const KEY_STEP = 2;

// seta -> para onde a imagem anda (o foco vai para o lado oposto)
const KEY_MOVES: Record<string, [number, number]> = {
  ArrowLeft: [KEY_STEP, 0],
  ArrowRight: [-KEY_STEP, 0],
  ArrowUp: [0, KEY_STEP],
  ArrowDown: [0, -KEY_STEP],
};

type Drag = {
  pointerX: number;
  pointerY: number;
  start: CoverCrop;
  // quanto o foco muda (em %) por pixel arrastado
  perPixelX: number;
  perPixelY: number;
};

// Enquadramento da capa: arrastar move a imagem dentro do recorte 16:9 e o
// controle deslizante aproxima. Só guarda foco e zoom; a imagem não é alterada.
export default function CoverCropEditor({
  src,
  crop,
  onChange,
  onError,
}: CoverCropEditorProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const dragRef = useRef<Drag | null>(null);

  const startDrag = (e: PointerEvent<HTMLDivElement>) => {
    const img = imgRef.current;
    if (e.button !== 0 || !img?.naturalWidth || !img.naturalHeight) return;
    e.currentTarget.setPointerCapture(e.pointerId);

    // parte da imagem que fica fora do recorte (com o zoom atual): arrastar
    // essa distância leva o foco de uma ponta (0%) à outra (100%)
    const box = e.currentTarget.getBoundingClientRect();
    const fit = Math.max(
      box.width / img.naturalWidth,
      box.height / img.naturalHeight,
    );
    const hiddenX = img.naturalWidth * fit * crop.zoom - box.width;
    const hiddenY = img.naturalHeight * fit * crop.zoom - box.height;

    dragRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      start: crop,
      perPixelX: hiddenX > 0 ? 100 / hiddenX : 0,
      perPixelY: hiddenY > 0 ? 100 / hiddenY : 0,
    };
  };

  const moveDrag = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    onChange(
      clampCrop({
        ...drag.start,
        x: drag.start.x - (e.clientX - drag.pointerX) * drag.perPixelX,
        y: drag.start.y - (e.clientY - drag.pointerY) * drag.perPixelY,
      }),
    );
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const moveWithKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    const move = KEY_MOVES[e.key];
    if (!move) return;
    e.preventDefault();
    onChange(clampCrop({ ...crop, x: crop.x + move[0], y: crop.y + move[1] }));
  };

  return (
    <div className="mt-3">
      <div
        role="group"
        aria-label="Enquadramento da capa: arraste ou use as setas para mover a imagem"
        aria-describedby="post-thumbnail-crop-help"
        tabIndex={0}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={moveWithKeys}
        className={`aspect-video w-full cursor-grab touch-none select-none overflow-hidden rounded-lg border border-slate-300 bg-slate-100 active:cursor-grabbing ${ui.focus}`}
      >
        <img
          ref={imgRef}
          src={src}
          alt="Prévia da imagem de capa"
          draggable={false}
          onError={onError}
          style={coverImageStyle(crop)}
          className="pointer-events-none size-full object-cover"
        />
      </div>
      <p id="post-thumbnail-crop-help" className="mt-2 text-sm text-slate-500">
        Arraste a imagem (ou use as setas) para escolher a parte que aparece no
        blog e no topo do post. A imagem original não é alterada.
      </p>

      <div className="mt-3 flex items-center gap-3">
        <label htmlFor="post-thumbnail-zoom" className="text-sm text-slate-500">
          Zoom
        </label>
        <input
          id="post-thumbnail-zoom"
          type="range"
          min={1}
          max={MAX_COVER_ZOOM}
          step={0.05}
          value={crop.zoom}
          onChange={(e) =>
            onChange(clampCrop({ ...crop, zoom: Number(e.target.value) }))
          }
          className="min-w-0 flex-1 cursor-pointer accent-green-800"
        />
        <span className="w-10 text-right text-sm tabular-nums text-slate-600">
          {crop.zoom.toFixed(1)}×
        </span>
      </div>

      <button
        type="button"
        onClick={() => onChange(DEFAULT_COVER_CROP)}
        disabled={isDefaultCrop(crop)}
        className={`${ui.secondaryBtn} mt-3 w-full`}
      >
        Centralizar
      </button>
    </div>
  );
}
