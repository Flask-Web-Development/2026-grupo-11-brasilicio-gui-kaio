import { ui } from "@/lib/ui";

type UploadPanelProps = {
  uploading: boolean;
  disabled: boolean;
  error: string;
  notice: string; // ex.: "Imagem enviada para a galeria."
  onUpload: () => void;
};

// envio de imagem para a galeria
export default function UploadPanel({
  uploading,
  disabled,
  error,
  notice,
  onUpload,
}: UploadPanelProps) {
  return (
    <section className={`${ui.panel} mb-6 p-5 sm:p-6`}>
      <h2 className="text-lg font-bold text-green-950">Enviar imagem</h2>
      <p className="mt-1 text-sm text-slate-600">
        JPEG, PNG, WebP ou GIF, até 4 MB. Imagens de outros sites não precisam
        ser cadastradas: cole o endereço delas direto no editor ou na capa.
      </p>

      <button
        type="button"
        disabled={disabled}
        onClick={onUpload}
        className={`${ui.primaryBtn} mt-4`}
      >
        {uploading ? "Enviando..." : "Enviar do computador"}
      </button>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mt-3 text-sm text-green-800">
          {notice}
        </p>
      )}
    </section>
  );
}
