import ChipGroup from "@/components/ui/ChipGroup";

import { PostStatus } from "@/types/post";

const STATUS_OPTIONS = [
  { value: PostStatus.RASCUNHO, label: "Rascunho" },
  { value: PostStatus.PUBLICADO, label: "Publicado" },
];

type StatusFieldProps = {
  value: PostStatus;
  onChange: (status: PostStatus) => void;
  revertingToDraft: boolean; // post publicado voltando para rascunho
};

// rascunho ou publicado
export default function StatusField({
  value,
  onChange,
  revertingToDraft,
}: StatusFieldProps) {
  return (
    <fieldset className="min-w-0 py-4">
      <legend className="text-sm text-slate-500">Status</legend>
      <ChipGroup
        options={STATUS_OPTIONS}
        value={value}
        onChange={onChange}
        className="mt-2"
      />
      {revertingToDraft && (
        <p className="mt-3 text-sm text-slate-600">
          Ao voltar para rascunho, o post sai do blog e a data de publicação é
          apagada. Se publicar de novo, a data será a de agora.
        </p>
      )}
    </fieldset>
  );
}
