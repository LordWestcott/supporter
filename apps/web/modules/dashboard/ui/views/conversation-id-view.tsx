"use client";

import { useOrganization } from "@clerk/nextjs";
import { api } from "@workspace/backend/_generated/api";
import { Doc, Id } from "@workspace/backend/_generated/dataModel";
import { Button } from "@workspace/ui/components/button";
import { useAction, useMutation, useQuery } from "convex/react";
import { MoreHorizontalIcon, Wand2Icon, FileTextIcon } from "lucide-react";
import { useThreadMessages, toUIMessages } from "@convex-dev/agent/react";
import {
  AIConversation,
  AIConversationContent,
  AIConversationScrollButton,
} from "@workspace/ui/components/ai/conversation";
import {
  AIInput,
  AIInputButton,
  AIInputSubmit,
  AIInputTextarea,
  AIInputToolbar,
  AIInputTools,
} from "@workspace/ui/components/ai/input";
import {
  AIMessage,
  AIMessageContent,
} from "@workspace/ui/components/ai/message";
import { AIResponse } from "@workspace/ui/components/ai/response";
import { Form, FormField } from "@workspace/ui/components/form";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { InfiniteScrollTrigger } from "@workspace/ui/components/infinite-scroll-trigger";
import { DicebearAvatar } from "@workspace/ui/components/dicebear-avatar";
import { ConversationStatusButton } from "../components/conversation-status-button";
import { useState } from "react";
import { useInfiniteScroll } from "@workspace/ui/hooks/use-infinite-scroll";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { cn } from "@workspace/ui/lib/utils";
import { ConversationSummary } from "../components/conversation-summary";
import { Card, CardContent } from "@workspace/ui/components/card";

//TODO: Ensure graceful handling of when user is not subscribed. - Disable Enhance, etc.
//TODO: This should also be present when trying to access files, etc.

const formSchema = z.object({
  message: z.string().min(1, { message: "Message is required" }),
});

export const ConversationIdView = ({
  conversationId,
}: {
  conversationId: string;
}) => {
  const clerkOrg = useOrganization();
  const clerkOrgId = clerkOrg?.organization?.id ?? "";

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: "",
    },
  });

  const enhanceResponse = useAction(
    api.private.widget.messages.enhanceResponse
  );
  const [isEnhancingResponse, setIsEnhancingResponse] = useState(false);
  const [shouldShowSummary, setShouldShowSummary] = useState(true);
  const handleEnhanceResponse = async () => {
    setIsEnhancingResponse(true);
    const currentValue = form.getValues("message");
    if (!currentValue) {
      return;
    }

    try {
      const response = await enhanceResponse({
        prompt: currentValue,
        threadId: conversation?.threadId ?? "",
        externalOrganizationId: clerkOrgId,
      });

      form.setValue("message", response);
    } catch (error) {
      console.error(error);
      //TODO: toast.error("Something went wrong while enhancing your response.");
    } finally {
      setIsEnhancingResponse(false);
    }
  };

  const createMessage = useMutation(api.private.widget.messages.create);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      if (!conversationId) {
        throw new Error("Conversation ID is required");
      }
      await createMessage({
        conversationId: conversationId as Id<"widgetConversations">,
        externalOrganizationId: clerkOrgId,
        messageText: values.message,
      });
    } catch (error) {
      console.error(error);
    } finally {
      form.reset();
    }
  };

  const conversation = useQuery(
    api.private.widget.widgetConversations.getOne,
    clerkOrgId
      ? {
          widgetConversationId: conversationId as Id<"widgetConversations">,
          externalOrganizationId: clerkOrgId,
        }
      : "skip"
  );

  const messages = useThreadMessages(
    api.private.widget.messages.getMany,
    conversation?.threadId && clerkOrgId
      ? {
          threadId: conversation.threadId,
          externalOrganizationId: clerkOrgId,
        }
      : "skip",
    { initialNumItems: 10 }
  );

  const { topElementRef, handleLoadMore, canLoadMore, isLoadingMore } =
    useInfiniteScroll({
      status: messages.status,
      loadMore: messages.loadMore,
      loadSize: 10,
    });

  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const updateWidgetConversationStatus = useAction(
    api.private.widget.widgetConversations.updateStatus
  );
  const handleToggleStatus = async () => {
    if (!conversation) {
      return;
    }

    setIsUpdatingStatus(true);
    const existingStatus = conversation.status;
    let newStatus: Doc<"widgetConversations">["status"];

    //Cycle through states: unresolved -> escalated -> resolved -> unresolved
    if (existingStatus === "unresolved") {
      newStatus = "escalated";
    } else if (existingStatus === "escalated") {
      newStatus = "resolved";
    } else {
      newStatus = "unresolved";
    }

    try {
      await updateWidgetConversationStatus({
        conversationId: conversation._id,
        status: newStatus,
        externalOrganizationId: clerkOrgId,
      });
    } catch (error) {
      //TODO: Add error handling. (toast etc.)
      console.error(error);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  if (!conversation || messages.status === "LoadingFirstPage") {
    return <ConversationIdViewLoading />;
  }

  return (
    <div className="flex h-full flex-col bg-muted">
      <header className="flex items-center justify-between border-b bg-background p-2.5">
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost">
            {/*TODO: Make this do something :) */}
            <MoreHorizontalIcon />
          </Button>
          {conversation?.status === "resolved" && conversation?.summary && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShouldShowSummary(!shouldShowSummary)}
            >
              <FileTextIcon />
              Summary
            </Button>
          )}
        </div>
        {!!conversation?.status && (
          <ConversationStatusButton
            status={
              conversation?.status as Doc<"widgetConversations">["status"]
            }
            onClick={handleToggleStatus}
            disabled={isUpdatingStatus}
          />
        )}
      </header>
      <div className="relative flex-1 overflow-hidden">
        <AIConversation
          className={cn(
            "max-h-[calc(100vh-180px)]",
            shouldShowSummary &&
              conversation?.summary &&
              conversation?.status === "resolved"
              ? "blur-sm"
              : ""
          )}
        >
          <AIConversationContent>
            <InfiniteScrollTrigger
              canLoadMore={canLoadMore}
              isLoadingMore={isLoadingMore}
              onLoadMore={handleLoadMore}
              ref={topElementRef}
            />
            {toUIMessages(messages.results ?? [])?.map((message) => {
              return (
                <AIMessage
                  //It's inverted because within the scope of the dashboard, we are the assistant.
                  from={message.role === "user" ? "assistant" : "user"}
                  key={message.id}
                >
                  <AIMessageContent>
                    <AIResponse>{message.text}</AIResponse>
                  </AIMessageContent>
                  {message.role === "user" && (
                    <DicebearAvatar
                      seed={conversation?.contactSession._id || "default-seed"}
                      size={32}
                    />
                  )}
                </AIMessage>
              );
            })}
          </AIConversationContent>
          <AIConversationScrollButton />
        </AIConversation>
        {shouldShowSummary && conversation?.summary && (
          <div className="absolute inset-0 z-10 flex items-start justify-center overflow-y-auto bg-background/80 p-4 backdrop-blur-sm">
            <Card className="w-full max-w-2xl mt-4">
              <CardContent className="pt-6">
                <ConversationSummary
                  shouldShowSummary={true}
                  summaryMarkdown={conversation.summary}
                />
              </CardContent>
            </Card>
          </div>
        )}
      </div>
      <div className="p-2">
        <Form {...form}>
          <AIInput onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              disabled={conversation?.status === "resolved"}
              name="message"
              render={({ field }) => (
                <AIInputTextarea
                  onChange={field.onChange}
                  disabled={
                    conversation?.status === "resolved" ||
                    form.formState.isSubmitting ||
                    isEnhancingResponse
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      form.handleSubmit(onSubmit)();
                    }
                  }}
                  placeholder={
                    conversation?.status === "resolved"
                      ? "This conversation has been resolved."
                      : "Type your response as an operator..."
                  }
                  value={field.value}
                />
              )}
            />
            <AIInputToolbar>
              <AIInputTools>
                <AIInputButton
                  disabled={
                    conversation?.status === "resolved" ||
                    isEnhancingResponse ||
                    !form.formState.isValid ||
                    form.formState.isSubmitting
                  }
                  onClick={handleEnhanceResponse}
                >
                  <Wand2Icon />
                  {isEnhancingResponse ? "Enhancing..." : "Enhance"}
                </AIInputButton>
              </AIInputTools>
              <AIInputSubmit
                disabled={
                  conversation?.status === "resolved" ||
                  !form.formState.isValid ||
                  form.formState.isSubmitting ||
                  isEnhancingResponse
                }
                status="ready"
                type="submit"
              />
            </AIInputToolbar>
          </AIInput>
        </Form>
      </div>
    </div>
  );
};

export const ConversationIdViewLoading = () => {
  return (
    <div className="flex h-full flex-col bg-muted">
      <header className="flex items-center justify-between border-b bg-background p-2.5">
        <Button size="sm" variant="ghost">
          <MoreHorizontalIcon />
        </Button>
      </header>
      <AIConversation className="max-h-[calc(100vh-180px)]">
        <AIConversationContent>
          {Array.from({ length: 8 }, (_, index) => {
            const isUser = index % 2 === 0;
            const widths = ["w-48", "w-60", "w-72"];
            const width = widths[index % widths.length];
            return (
              <div
                className={cn(
                  "group flex w-ful items-end justify-end gap-2 py-2 [&>div]:max-w-[80%]",
                  isUser ? "is-user" : "is-assistant flex-row-reverse"
                )}
                key={index}
              >
                <Skeleton
                  className={`h-9 ${width} rounded-lg bg-neutral-200`}
                />
                <Skeleton className="size-8 rounded-full bg-neutral-200" />
              </div>
            );
          })}
        </AIConversationContent>
      </AIConversation>
      <div className="p-2">
        <AIInput>
          <AIInputTextarea
            disabled
            placeholder="Type your response as an operator..."
          />
          <AIInputToolbar>
            <AIInputTools />
            <AIInputSubmit disabled status="ready" />
          </AIInputToolbar>
        </AIInput>
      </div>
    </div>
  );
};
