import Link from "next/link";

import { ui } from "@/lib/ui";

// fim do post: aviso de que o portal não é oficial e voltar para a lista
export default function PostFooter() {
  return (
    <div className="mt-10 border-t border-slate-200 pt-6">
      <p className="mb-4 text-xs text-slate-500">
        O PAE - IFPAR não é um meio oficial de comunicação do IFRN
      </p>

      <Link href="/blog" className={ui.secondaryBtn}>
        Voltar para publicações
      </Link>
    </div>
  );
}
