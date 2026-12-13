type FixedFieldProps = {
  checked: boolean;
  disabled: boolean; // só posts publicados podem ser fixados
  onChange: (checked: boolean) => void;
};

// fixar o post no topo do blog
export default function FixedField({ checked, disabled, onChange }: FixedFieldProps) {
  return (
    <div className="py-4">
      <label className="-mx-2 flex min-h-11 items-start gap-3 rounded-lg px-2 py-1 transition-colors duration-150 has-enabled:cursor-pointer has-enabled:hover:bg-slate-50 has-enabled:active:bg-slate-100 has-disabled:cursor-not-allowed">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 size-5 accent-green-800 enabled:cursor-pointer disabled:cursor-not-allowed"
        />
        <span className="font-semibold text-green-950">
          Fixar no topo do blog
        </span>
      </label>
      <p className="text-sm text-slate-500">
        Só posts publicados podem ser fixados.
      </p>
    </div>
  );
}
