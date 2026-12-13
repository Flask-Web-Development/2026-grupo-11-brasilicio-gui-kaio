import type { ReactNode } from "react";

const tones = {
  error: "border-red-200 bg-red-50 text-red-800",
  success: "border-green-200 bg-green-50 text-green-800",
  neutral: "border-slate-300 bg-slate-100 text-slate-700",
};

type AlertProps = {
  children: ReactNode;
  tone?: keyof typeof tones;
  className?: string; // só margem (ex.: "mt-4", "mb-6")
};

// aviso em caixa: erro de uma ação, confirmação de que deu certo ou informação
export default function Alert({
  children,
  tone = "error",
  className = "",
}: AlertProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-xl border p-4 text-sm ${tones[tone]} ${className}`}
    >
      {children}
    </div>
  );
}
