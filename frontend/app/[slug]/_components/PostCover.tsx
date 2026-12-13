type PostCoverProps = {
  src: string;
  alt: string | null; // vazio = decorativa (o leitor de tela pula)
};

// capa no topo do post; se o link estiver quebrado, some em vez de mostrar o ícone de erro
export default function PostCover({ src, alt }: PostCoverProps) {
  return (
    <img
      src={src}
      alt={alt ?? ""}
      className="mb-8 aspect-video w-full rounded-xl bg-slate-100 object-cover"
      onError={(e) => {
        e.currentTarget.hidden = true;
      }}
    />
  );
}
