// estilos compartilhados (classes do Tailwind)
const focus = `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700`;
const focusGold = `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300`;

const disabled = `disabled:cursor-not-allowed disabled:opacity-50`;

// base de todo botão/link com cara de botão: cursor de clique e troca de cor suave
// (hover = passar o mouse, active = enquanto está pressionado)
const pressable = `cursor-pointer transition-colors duration-150`;

export const ui = {
  focus,
  focusGold,
  disabled,
  pressable,
  panel: `rounded-2xl border border-slate-300 bg-white`,
  input: `min-h-11 w-full rounded-xl border border-slate-300 bg-white px-4 text-slate-700 placeholder:text-slate-400 ${focus}`,
  field: `w-full rounded-xl border border-slate-300 bg-white p-4 text-slate-700 placeholder:text-slate-400 ${focus}`,
  primaryBtn: `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-green-900 px-5 text-sm font-semibold text-white ${pressable} hover:bg-green-800 active:bg-green-950 ${disabled} ${focus}`,
  secondaryBtn: `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 ${pressable} hover:border-green-700 hover:bg-green-50 hover:text-green-800 active:bg-green-100 ${disabled} ${focus}`,
  dangerBtn: `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-300 bg-white px-4 text-sm font-medium text-red-700 ${pressable} hover:bg-red-50 active:bg-red-100 ${disabled} ${focus}`,
  dangerSolidBtn: `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-700 px-5 text-sm font-semibold text-white ${pressable} hover:bg-red-600 active:bg-red-800 ${disabled} ${focus}`,
  // botão de destaque dourado sobre fundo escuro (landing); cresce um pouco no hover
  goldBtn: `inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#D4A017] px-6 py-3 text-sm font-semibold text-[#0B3D2E] cursor-pointer transition-[background-color,scale] duration-150 hover:scale-[1.03] hover:bg-[#E2B12F] active:scale-100 active:bg-[#B8890F] motion-reduce:hover:scale-100 ${disabled} ${focusGold}`,
  // link dourado sobre fundo escuro, fora do texto corrido: sublinha só no hover/foco
  goldLink: `rounded-sm font-medium text-[#D4A017] underline-offset-4 hover:underline focus-visible:underline ${pressable} hover:text-[#E2B12F] active:text-[#B8890F] ${focusGold}`,
  // link no meio do texto
  textLink: `rounded-sm font-medium text-green-800 underline underline-offset-2 ${pressable} hover:bg-green-50 hover:text-green-950 active:bg-green-100 ${focus}`,
  // linha de lista que é um link inteiro (cards do blog, perguntas da ouvidoria)
  rowLink: `${pressable} hover:bg-slate-50 active:bg-slate-100 focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-green-700`,
  // rótulo pequeno em caixa alta acima de títulos, sobre fundo escuro (dourado ou discreto)
  eyebrowGold: `text-[11px] font-semibold uppercase tracking-[0.25em] text-[#D4A017]`,
  eyebrowMuted: `text-[11px] font-semibold uppercase tracking-[0.25em] text-white/40`,
  chip: (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm font-medium ${pressable} ${focus} ${
      active
        ? `border-green-900 bg-green-900 text-white hover:bg-green-800 active:bg-green-950`
        : `border-slate-300 bg-white text-slate-600 hover:border-green-700 hover:bg-green-50 hover:text-green-800 active:bg-green-100`
    }`,
  // cores de badge
  tone: {
    neutral: `bg-slate-100 text-slate-600`,
    success: `bg-green-100 text-green-800`,
    warning: `bg-amber-100 text-amber-800`,
    danger: `bg-red-100 text-red-800`,
    dark: `bg-slate-700 text-white`,
    highlight: `bg-amber-400 text-green-950`, // "Fixado" sobre a faixa verde
  },
};
