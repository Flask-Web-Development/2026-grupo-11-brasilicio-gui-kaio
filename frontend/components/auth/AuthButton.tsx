import type { ReactNode } from "react";
import { ImSpinner8 } from "react-icons/im";

const variants = {
  primary: "bg-[#E0A53C] hover:bg-[#d1962f]",
  secondary: "border border-gray-500 bg-[#adadad] hover:bg-[#bdbdbd]",
};

type AuthButtonProps = {
  children: ReactNode;
  variant?: keyof typeof variants;
  type?: "submit" | "button";
  loading?: boolean; // mostra o spinner
  disabled?: boolean;
  onClick?: () => void;
};

export default function AuthButton({
  children,
  variant = "primary",
  type = "button",
  loading = false,
  disabled = false,
  onClick,
}: AuthButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`mt-1 min-h-10 rounded-lg px-4 py-2.5 text-sm font-semibold text-black transition disabled:cursor-not-allowed disabled:opacity-70 ${variants[variant]}`}
    >
      {loading ? (
        <>
          <ImSpinner8
            size={21}
            aria-hidden
            className="animate-spin place-self-center"
          />
          <span className="sr-only">Entrando...</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
