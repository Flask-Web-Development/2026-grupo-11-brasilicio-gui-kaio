import { BiSearch } from "react-icons/bi";

import { ui } from "@/lib/ui";

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string; // nome do campo para leitores de tela
};

// campo de busca com lupa (listas do painel)
export default function SearchInput({
  value,
  onChange,
  placeholder,
  label,
}: SearchInputProps) {
  return (
    <div className="relative">
      <BiSearch
        size={20}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className={`${ui.input} pl-10`}
      />
    </div>
  );
}
