import PageShell from "@/components/layout/PageShell";
import ErrorState from "@/components/ui/ErrorState";

type DetailErrorProps = {
  title: string;
  message: string;
  onRetry: () => void;
  backHref: string;
  backLabel: string;
};

// erro ao abrir uma página de detalhe (post, solicitação, editor de post);
// par do DetailSkeleton
export default function DetailError(props: DetailErrorProps) {
  return (
    <PageShell>
      <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
        <ErrorState {...props} />
      </div>
    </PageShell>
  );
}
