import { BsPinAngle, BsPinAngleFill } from "react-icons/bs";

import { ui } from "@/lib/ui";

type PinToggleProps = {
  fixed: boolean;
  busy: boolean;
  onClick: () => void;
};

export default function PinToggle({ fixed, busy, onClick }: PinToggleProps) {
  const hint = fixed ? "Desafixar do topo do blog" : "Fixar no topo do blog";
  const base = `relative inline-flex items-center rounded-md after:absolute after:-inset-x-1 after:-inset-y-3 ${ui.pressable} ${ui.disabled} ${ui.focus}`;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      aria-label="Fixar no topo do blog"
      aria-pressed={fixed}
      title={hint}
      className={
        fixed
          ? `${base} gap-1 px-2 py-0.5 text-xs font-semibold ${ui.tone.warning} hover:bg-amber-200 active:bg-amber-300`
          : `${base} p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 active:bg-slate-200`
      }
    >
      {fixed ? (
        <>
          Fixado
          <BsPinAngleFill size={12} aria-hidden="true" />
        </>
      ) : (
        <BsPinAngle size={16} aria-hidden="true" />
      )}
    </button>
  );
}
