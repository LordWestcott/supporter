"use client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { ScrollArea } from "@workspace/ui/components/scroll-area";
import { useInfiniteScroll } from "@workspace/ui/hooks/use-infinite-scroll";
import { InfiniteScrollTrigger } from "@workspace/ui/components/infinite-scroll-trigger";
import { DicebearAvatar } from "@workspace/ui/components/dicebear-avatar";
import { formatDistanceToNow } from "date-fns";
import { ConversationStatusIcon } from "@workspace/ui/components/conversation-status-icon";
import {
  ListIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  CheckIcon,
  CornerUpLeftIcon,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";
import { useOrganization } from "@clerk/nextjs";
import { usePaginatedQuery } from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import { getCountryFlagUrl, getCountryFromTimezone } from "@/lib/country-utils";
import Link from "next/link";
import { cn } from "@workspace/ui/lib/utils";
import { usePathname } from "next/navigation";
import { statusFilterAtom } from "../../atoms";
import { useAtomValue, useSetAtom } from "jotai/react";
import { Doc } from "@workspace/backend/_generated/dataModel";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { useState, useEffect } from "react";

const TimeRemaining = ({
  willAutoResolveAt,
}: {
  willAutoResolveAt: number;
}) => {
  const [timeRemaining, setTimeRemaining] = useState<string>("");
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const updateTimeRemaining = () => {
      const now = Date.now();
      const remaining = willAutoResolveAt - now;

      if (remaining <= 0) {
        setTimeRemaining("Auto resolving...");
        setIsExpired(true);
        return;
      }

      setIsExpired(false);
      const totalSeconds = Math.floor(remaining / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      const formatted = `${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
      setTimeRemaining(formatted);
    };

    updateTimeRemaining();
    const interval = setInterval(updateTimeRemaining, 1000);

    return () => clearInterval(interval);
  }, [willAutoResolveAt]);

  if (!timeRemaining) return null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="text-muted-foreground text-xs cursor-default">
          {timeRemaining}
        </span>
      </TooltipTrigger>
      {!isExpired && (
        <TooltipContent side="top" sideOffset={4}>
          Time until conversation auto-resolves without user input
        </TooltipContent>
      )}
    </Tooltip>
  );
};

export const ConversationsPanel = () => {
  const pathname = usePathname();
  const clerkOrg = useOrganization();
  const clerkOrgId = clerkOrg?.organization?.id ?? "";

  const statusFilter = useAtomValue(statusFilterAtom);
  const setStatusFilter = useSetAtom(statusFilterAtom);

  const conversations = usePaginatedQuery(
    api.private.widget.widgetConversations.getMany,
    clerkOrgId
      ? {
          externalOrganizationId: clerkOrgId,
          status: statusFilter === "all" ? undefined : statusFilter,
        }
      : "skip",
    {
      initialNumItems: 10,
    }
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

  let conversationsContent: React.ReactNode;
  if (isLoadingFirstPage) {
    conversationsContent = <SkeletonConversations />;
  } else if (conversations.results.length === 0) {
    conversationsContent = (
      <div className="flex flex-1 items-center justify-center p-8 text-center text-muted-foreground">
        <p>No conversations found</p>
      </div>
    );
  } else {
    conversationsContent = (
      <ScrollArea className="max-h-[calc(100vh-53px)] p-2">
        <div className="flex w-full flex-1 flex-col text-sm">
          {conversations.results.map((conversation) => {
            const isLastMessageFromOperator =
              conversation.lastMessage?.message?.role !== "user";
            const country = getCountryFromTimezone(
              conversation.contactSession.metadata?.timezone ?? ""
            );
            const countryFlagUrl = country?.code
              ? getCountryFlagUrl(country.code)
              : undefined;

            return (
              <Link
                href={`/conversations/${conversation._id}`}
                key={conversation._id}
                className={cn(
                  "relative flex cursor-pointer items-start gap-3 border-b p-4 py-5 text-sm leading-tight hover:bg-accent hover:text-accent-foreground min-h-[112px]",
                  pathname === `/conversations/${conversation._id}` &&
                    "bg-accent text-accent-foreground"
                )}
              >
                <div
                  className={cn(
                    "-translate-y-1/2 absolute top-1/2 left-0 h-[64%] w-1 rounded-r-full bg-neutral-300 opacity-0 transition-opacity",
                    pathname === `/conversations/${conversation._id}` &&
                      "opacity-100"
                  )}
                />
                <DicebearAvatar
                  seed={conversation.contactSession._id}
                  badgeImageUrl={countryFlagUrl}
                  size={40}
                  className="shrink-0"
                />
                <div className="flex-1">
                  <div className="flex w-full items-center gap-2">
                    <span className="truncate font-bold">
                      {conversation.contactSession.name}
                    </span>
                    <span className="ml-auto shrink-0 text-muted-foreground text-xs">
                      {formatDistanceToNow(
                        new Date(conversation.contactSession._creationTime)
                      )}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <div className="flex w-0 grow items-center gap-1">
                      {isLastMessageFromOperator && (
                        <CornerUpLeftIcon className="size-3 shrink-0 text-muted-foreground" />
                      )}
                      <span
                        className={cn(
                          "line-clamp-1 text-muted-foreground text-xs",
                          !isLastMessageFromOperator && "font-bold text-black"
                        )}
                      >
                        {conversation.lastMessage?.text}
                      </span>
                    </div>
                    <ConversationStatusIcon status={conversation.status} />
                  </div>
                  {conversation.status !== "resolved" &&
                    conversation.willAutoResolveAt !== undefined && (
                      <div className="mt-1.5">
                        <TimeRemaining
                          willAutoResolveAt={conversation.willAutoResolveAt}
                        />
                      </div>
                    )}
                </div>
              </Link>
            );
          })}
          <InfiniteScrollTrigger
            canLoadMore={canLoadMore}
            isLoadingMore={isLoadingMore}
            onLoadMore={handleLoadMore}
            ref={topElementRef}
          />
        </div>
      </ScrollArea>
    );
  }

  return (
    <div className="flex h-full w-full flex-col bg-background text-sidebar-foreground">
      <div className="flex flex-col gap-3.5 border-b p-2">
        <Select
          defaultValue="all"
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(
              value as Doc<"widgetConversations">["status"] | "all"
            );
          }}
        >
          <SelectTrigger className="h-8 border-none px-1.5 shadow-none ring-0 hover:bg-accent hover:text-accent-foreground focus-visible:ring-0">
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <ConversationFilterSelectItem
              value="all"
              icon={<ListIcon className="size-4" />}
              label="All"
            />
            <ConversationFilterSelectItem
              value="unresolved"
              icon={<ArrowRightIcon className="size-4" />}
              label="Unresolved"
            />
            <ConversationFilterSelectItem
              value="escalated"
              icon={<ArrowUpIcon className="size-4" />}
              label="Escalated"
            />
            <ConversationFilterSelectItem
              value="resolved"
              icon={<CheckIcon className="size-4" />}
              label="Resolved"
            />
          </SelectContent>
        </Select>
      </div>
      {conversationsContent}
    </div>
  );
};

const ConversationFilterSelectItem = ({
  value,
  icon,
  label,
}: {
  value: string;
  icon: React.ReactNode;
  label: string;
}) => {
  return (
    <SelectItem value={value}>
      <div className="flex items-center gap-2">
        {icon}
        <span>{label}</span>
      </div>
    </SelectItem>
  );
};

export const SkeletonConversations = () => {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-auto">
      <div className="relative flex w-full min-w-0 flex-col p-2">
        <div className="w-full space-y-2">
          {Array.from({ length: 8 }).map((_, index) => (
            <div className="flex items-start gap-3 rounded-lg p-4" key={index}>
              <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1">
                <div className="flex w-full items-center gap-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="ml-auto h-3 w-12 shrink-0" />
                </div>
                <div className="mt-2">
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
