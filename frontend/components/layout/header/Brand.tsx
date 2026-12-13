import Link from "next/link";

import { ui } from "@/lib/ui";

export default function Brand() {
  return (
    <div className="flex items-center gap-3">
      <a
        href="https://portal.ifrn.edu.br"
        aria-label="Portal do IFRN"
        className={`-m-1 shrink-0 rounded-lg p-1 ${ui.pressable} hover:bg-slate-100 active:bg-slate-200 ${ui.focus}`}
      >
        <img
          src="https://ead.ifrn.edu.br/portal/wp-content/uploads/2023/02/ifrn-logo.png"
          alt="Logo do Instituto Federal do Rio Grande do Norte"
          className="size-10 sm:size-11"
        />
      </a>

      <span className="h-8 w-px bg-slate-300" aria-hidden />

      <Link
        href="/"
        className={`-mx-2 -my-1 flex flex-col gap-1 rounded-lg px-2 py-1 leading-none ${ui.pressable} hover:bg-slate-100 active:bg-slate-200 ${ui.focus}`}
      >
        <span className="text-xl font-extrabold tracking-tight text-green-950 sm:text-2xl">
          Portal de Apoio Estudantil IFPAR
        </span>
        <span className="text-xs text-slate-500">IFRN campus Parnamirim</span>
      </Link>
    </div>
  );
}
