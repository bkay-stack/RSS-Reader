import { LoaderCircle } from "lucide-react";

type LoadMoreButtonProps = {
  onClick: () => void;
  isLoading: boolean;
  isError: boolean;
};

// Under the list, while there are older articles to load.
export default function LoadMoreButton({
  onClick,
  isLoading,
  isError,
}: LoadMoreButtonProps) {
  return (
    <div className="flex flex-col items-center gap-2 px-3 py-6">
      {isError && (
        <p role="alert" className="text-sm text-error">
          Couldn&apos;t load more articles. Try again.
        </p>
      )}
      <button
        type="button"
        onClick={onClick}
        disabled={isLoading}
        className="flex cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60 pointer-coarse:py-3">
        {isLoading && (
          <LoaderCircle
            aria-hidden="true"
            className="h-4 w-4 animate-spin motion-reduce:animate-none"
          />
        )}
        {isLoading ? "Loading..." : "Load more"}
      </button>
    </div>
  );
}
