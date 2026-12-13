import Link from "next/link";

import { ui } from "@/lib/ui";

type FormActionsProps = {
  error: string;
  submitLabel: string;
  submitDisabled: boolean;
};

// rodapé do formulário: erro, salvar e cancelar
export default function FormActions({
  error,
  submitLabel,
  submitDisabled,
}: FormActionsProps) {
  return (
    <div className="mt-10 border-t border-slate-200 pt-6">
      {error && (
        <p role="alert" className="mb-4 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={submitDisabled}
          className={ui.primaryBtn}
        >
          {submitLabel}
        </button>
        <Link href="/admin/dashboard" className={ui.secondaryBtn}>
          Cancelar
        </Link>
      </div>
    </div>
  );
}
