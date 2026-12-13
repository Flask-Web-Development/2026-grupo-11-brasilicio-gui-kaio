import PageShell from "@/components/layout/PageShell";

type DetailSkeletonProps = {
  label: string;
  heroLines: string[]; // barras da faixa verde, com tamanho, margem e borda
  bodyLines: string[]; // largura das linhas do texto
};

// carregamento das páginas de detalhe: faixa verde + texto + barra lateral;
// par do DetailError
export default function DetailSkeleton({
  label,
  heroLines,
  bodyLines,
}: DetailSkeletonProps) {
  return (
    <PageShell className="animate-pulse motion-reduce:animate-none">
      <div role="status">
        <span className="sr-only">{label}</span>

        <div className="bg-green-950">
          <div className="mx-auto w-full max-w-5xl px-4 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-6">
            {heroLines.map((line, i) => (
              <div key={i} className={`${line} bg-green-900`} />
            ))}
          </div>
        </div>

        <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-10 lg:py-12">
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-6 sm:p-10 lg:order-first">
            {bodyLines.map((width, i) => (
              <div key={i} className={`h-5 ${width} rounded bg-slate-200`} />
            ))}
          </div>
          <div className="space-y-4 lg:order-last">
            <div className="h-12 rounded bg-slate-300" />
            <div className="h-12 rounded bg-slate-300" />
          </div>
        </div>
      </div>
    </PageShell>
  );
}
