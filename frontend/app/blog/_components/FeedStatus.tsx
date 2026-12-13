import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";

type FeedStatusProps = {
  count: number; // publicações já na tela
  isLoading: boolean;
  error: string;
  hasMore: boolean;
  hasFilters: boolean;
  onRetry: () => void;
  onClearFilters: () => void;
};

// avisos abaixo da lista do blog: carregando, erro, nada encontrado ou fim da lista
export default function FeedStatus({
  count,
  isLoading,
  error,
  hasMore,
  hasFilters,
  onRetry,
  onClearFilters,
}: FeedStatusProps) {
  return (
    <>
      {isLoading && (
        <div className="flex items-center gap-2 py-8 text-sm text-slate-600">
          <span className="size-1.5 animate-pulse rounded-full bg-green-700 motion-reduce:animate-none" />
          {count === 0
            ? "Carregando publicações"
            : "Carregando mais publicações"}
        </div>
      )}

      {error && (
        <ErrorState
          title="Não foi possível carregar as publicações."
          message={error}
          onRetry={onRetry}
        />
      )}

      {!isLoading && !error && count === 0 && (
        <EmptyState
          align="start"
          description={
            hasFilters
              ? "Nenhuma publicação encontrada. Tente outro termo ou outra tag."
              : "Ainda não há publicações."
          }
          action={
            hasFilters
              ? { label: "Limpar filtros", onClick: onClearFilters }
              : undefined
          }
        />
      )}

      {!hasMore && !isLoading && !error && count > 0 && (
        <p className="py-8 text-sm text-slate-600">Isso é tudo por enquanto.</p>
      )}
    </>
  );
}
