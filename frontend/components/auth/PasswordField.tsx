import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

type PasswordFieldProps = {
  value: string;
  onChange: (value: string) => void;
};

export default function PasswordField({ value, onChange }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="password" className="text-sm font-medium text-black">
        Senha
      </label>
      <div className="flex items-center gap-2 rounded-lg border border-[#ddd3bd] bg-white px-3 py-2.5 focus-within:border-[#0F3D2E] focus-within:ring-2 focus-within:ring-[#0F3D2E]/20">
        <input
          id="password"
          type={visible ? "text" : "password"}
          required
          autoComplete="current-password"
          placeholder="•••••••••••"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent text-sm text-black outline-none placeholder:text-[#a89f8d]"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
          aria-pressed={visible}
          className="-m-1 shrink-0 cursor-pointer rounded-md p-1 text-[#8a8171] transition-colors duration-150 hover:bg-black/5 hover:text-black active:bg-black/10 focus-visible:outline-2 focus-visible:outline-[#0F3D2E]"
        >
          {visible ? (
            <FaEye size={20} aria-hidden />
          ) : (
            <FaEyeSlash size={20} aria-hidden />
          )}
        </button>
      </div>
    </div>
  );
}
