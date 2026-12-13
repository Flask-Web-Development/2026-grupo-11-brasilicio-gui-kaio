type AuthFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
};

export default function AuthField({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
}: AuthFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-black">
        {label}
      </label>
      <input
        id={id}
        type="text"
        required
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-[#ddd3bd] bg-white px-3 py-2.5 text-sm text-black outline-none placeholder:text-[#a89f8d] focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#0F3D2E]/20"
      />
    </div>
  );
}
