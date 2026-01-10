"use client";

import { AIResponse } from "@workspace/ui/components/ai/response";
import { cn } from "@workspace/ui/lib/utils";

interface ConversationSummaryProps {
  summaryMarkdown?: string;
  shouldShowSummary?: boolean;
}

export const ConversationSummary = ({
  summaryMarkdown,
  shouldShowSummary,
}: ConversationSummaryProps) => {
  if (!shouldShowSummary || !summaryMarkdown) {
    return null;
  }

  return (
    <div
      className={cn(
        "text-sm leading-relaxed [&_p]:text-muted-foreground [&_p]:mb-3 [&_p:last-child]:mb-0 [&_h1]:text-foreground [&_h2]:text-foreground [&_h3]:text-foreground [&_h4]:text-foreground [&_h5]:text-foreground [&_h6]:text-foreground [&_strong]:text-foreground [&_ul]:text-muted-foreground [&_ol]:text-muted-foreground [&_li]:text-muted-foreground"
      )}
    >
      <AIResponse>{summaryMarkdown}</AIResponse>
    </div>
  );
};
