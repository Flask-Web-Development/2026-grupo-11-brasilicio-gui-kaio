import { BiTransferAlt } from "react-icons/bi";

import { ui } from "@/lib/ui";

// cores do badge de status + hover/pressionado, para parecer clicável
const tones = {
  published: `${ui.tone.success} hover:bg-green-200 active:bg-green-300`,
  draft: `${ui.tone.neutral} hover:bg-slate-200 active:bg-slate-300`,
};

type StatusToggleProps = {
  published: boolean;
  busy: boolean;
  onClick: () => void;
};

export default function StatusToggle({
  published,
  busy,
  onClick,
}: StatusToggleProps) {
  const label = published ? "Publicado" : "Rascunho";
  const action = published ? "Mudar para rascunho" : "Publicar";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      aria-label={`${label}. ${action}`}
      title={action}
      className={`relative inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold after:absolute after:-inset-x-1 after:-inset-y-3 ${tones[published ? "published" : "draft"]} ${ui.pressable} ${ui.disabled} ${ui.focus}`}
    >
      {label}
      <BiTransferAlt size={14} aria-hidden="true" />
    </button>
  );
}
