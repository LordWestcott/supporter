import { cn } from "@workspace/ui/lib/utils";
import { Button } from "@workspace/ui/components/button";
import type { RefObject } from "react";

interface InfiniteScrollTriggerProps {
  canLoadMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
  loadMoreText?: string;
  noMoreText?: string;
  className?: string;
  ref: RefObject<HTMLDivElement | null>;
}

export const InfiniteScrollTrigger = ({
  canLoadMore,
  isLoadingMore,
  onLoadMore,
  loadMoreText = "Load more",
  noMoreText = "No more items",
  className,
  ref,
}: InfiniteScrollTriggerProps) => {
  let text = loadMoreText;
  if (isLoadingMore) {
    text = "Loading...";
  } else if (!canLoadMore) {
    text = noMoreText;
  }
  return (
    <div className={cn("flex w-full justify-center py-2", className)} ref={ref}>
      <Button
        onClick={onLoadMore}
        disabled={!canLoadMore || isLoadingMore}
        size="sm"
        variant="ghost"
      >
        {text || loadMoreText}
      </Button>
    </div>
  );
};
