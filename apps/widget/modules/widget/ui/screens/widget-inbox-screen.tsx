"use client";

import { WidgetHeader } from "../../ui/components/widget-header";
import { WidgetFooter } from "../../ui/components/widget-footer";
import { ArrowLeftIcon, MessageSquareTextIcon } from "lucide-react";
import { ConversationStatusIcon } from "@workspace/ui/components/conversation-status-icon";
import { Button } from "@workspace/ui/components/button";
import { useAtomValue, useSetAtom } from "jotai";
import {
  organizationIdAtom,
  screenAtom,
  contactSessionIdAtomFamily,
  conversationIdAtom,
} from "../../atoms/widget-atoms";
import { formatDistanceToNow } from "date-fns";
import { useMemo } from "react";
import { Id } from "@workspace/backend/_generated/dataModel";
import { usePaginatedQuery } from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import { useInfiniteScroll } from "@workspace/ui/hooks/use-infinite-scroll";
import { InfiniteScrollTrigger } from "@workspace/ui/components/infinite-scroll-trigger";
import { Skeleton } from "@workspace/ui/components/skeleton";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty";

export const WidgetInboxScreen = () => {
  const setScreen = useSetAtom(screenAtom);
  const setConversationId = useSetAtom(conversationIdAtom);

  const organizationId = useAtomValue(organizationIdAtom);
  const contactSessionIdAtom = useMemo(() => {
    return contactSessionIdAtomFamily(
      (organizationId as Id<"organizations">) ?? ("" as Id<"organizations">)
    );
  }, [organizationId]);
  const widgetContactSessionId = useAtomValue(contactSessionIdAtom);

  const conversations = usePaginatedQuery(
    api.public.widget.widgetConversations.getMany,
    widgetContactSessionId && organizationId
      ? { organizationId, widgetContactSessionId }
      : "skip",
    { initialNumItems: 10 }
  );

  const {
    topElementRef,
    handleLoadMore,
    canLoadMore,
    isLoadingMore,
    isLoadingFirstPage,
  } = useInfiniteScroll({
    status: conversations.status,
    loadMore: conversations.loadMore,
    loadSize: 10,
  });

  return (
    <>
      <WidgetHeader>
        <div className="flex items-center gap-x-2">
          <Button
            size="icon"
            variant="transparent"
            onClick={() => {
              setScreen("selection");
            }}
          >
            <ArrowLeftIcon />
          </Button>
          <p>Inbox</p>
        </div>
      </WidgetHeader>
      <div className="flex flex-1 flex-col gap-y-2 p-4 overflow-y-auto">
        {(() => {
          if (isLoadingFirstPage) {
            return (
              <div
                className="flex flex-col gap-y-2"
                aria-label="Loading conversations"
              >
                {Array.from({ length: 3 }, (_, index) => (
                  <Skeleton
                    key={`skeleton-${index}`}
                    className="h-20 w-full rounded-md"
                  />
                ))}
              </div>
            );
          }

          if (conversations?.results.length > 0) {
            return (
              <>
                {conversations.results.map((conversation) => {
                  return (
                    <Button
                      className="h-20 w-full justify-between"
                      key={conversation._id}
                      onClick={() => {
                        setConversationId(conversation._id);
                        setScreen("chat");
                      }}
                      variant="outline"
                    >
                      <div className="flex w-full flex-col gap-4 overflow-hidden text-start">
                        <div className="flex w-full items-center justify-between gap-x-2">
                          <p className="text-muted-foreground text-xs">
                            {formatDistanceToNow(
                              new Date(conversation._creationTime)
                            )}
                          </p>
                        </div>
                        <div className="flex w-full items-center justify-between gap-x-2">
                          <p className="truncate text-sm">
                            {conversation.lastMessage?.text}
                          </p>
                          <ConversationStatusIcon
                            status={conversation.status}
                            className="shrink-0"
                          />
                        </div>
                      </div>
                    </Button>
                  );
                })}
                <InfiniteScrollTrigger
                  canLoadMore={canLoadMore}
                  isLoadingMore={isLoadingMore}
                  onLoadMore={handleLoadMore}
                  ref={topElementRef}
                />
              </>
            );
          }

          return (
            <Empty className="flex-1" aria-label="No conversations">
              <EmptyContent>
                <EmptyMedia variant="icon">
                  <MessageSquareTextIcon className="size-6" />
                </EmptyMedia>
                <EmptyTitle>No conversations yet</EmptyTitle>
                <EmptyDescription>
                  Start a conversation to get help or ask a question.
                </EmptyDescription>
                <Button
                  onClick={() => {
                    setScreen("chat");
                  }}
                  className="mt-2"
                >
                  Start a conversation
                </Button>
              </EmptyContent>
            </Empty>
          );
        })()}
      </div>
      <WidgetFooter />
    </>
  );
};
