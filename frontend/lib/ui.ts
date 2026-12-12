// estilos compartilhados (classes do Tailwind)
const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700";

const disabled = "disabled:cursor-not-allowed disabled:opacity-50";

export const ui = {
  focus,
  disabled,
  panel: "rounded-2xl border border-slate-300 bg-white",
  input: `min-h-11 w-full rounded-xl border border-slate-300 bg-white px-4 text-slate-700 placeholder:text-slate-400 ${focus}`,
  field: `w-full rounded-xl border border-slate-300 bg-white p-4 text-slate-700 placeholder:text-slate-400 ${focus}`,
  primaryBtn: `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-green-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-green-800 ${disabled} ${focus}`,
  secondaryBtn: `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-medium text-slate-700 transition-colors hover:border-green-700 hover:text-green-800 ${disabled} ${focus}`,
  dangerBtn: `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-300 px-4 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 ${disabled} ${focus}`,
  dangerSolidBtn: `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-red-600 ${disabled} ${focus}`,
  chip: (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${focus} ${
      active
        ? "border-green-900 bg-green-900 text-white"
        : "border-slate-300 bg-white text-slate-600 hover:border-green-700 hover:text-green-800"
    }`,
  // cores de badge
  tone: {
    neutral: "bg-slate-100 text-slate-600",
    success: "bg-green-100 text-green-800",
    warning: "bg-amber-100 text-amber-800",
    danger: "bg-red-100 text-red-800",
    dark: "bg-slate-700 text-white",
    highlight: "bg-amber-400 text-green-950", // "Fixado" sobre a faixa verde
  },
};
