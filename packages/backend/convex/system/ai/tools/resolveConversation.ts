import { createTool } from "@convex-dev/agent";
import { internal } from "@workspace/backend/_generated/api.js";
import z from "zod";
import { supportAgent } from "../agents/supportAgent.js";

export const resolveConversation = createTool({
  description: "Resolve a conversation",
  args: z.object({}),
  handler: async (ctx, args) => {
    if (!ctx.threadId) {
      return "Missing thread ID";
    }

    await ctx.runAction(
      internal.system.widget.widgetConversations
        .conversationResolvedForAnalysis,
      {
        threadId: ctx.threadId,
      }
    );

    await supportAgent.saveMessage(ctx, {
      threadId: ctx.threadId,
      message: {
        role: "assistant",
        content: "Conversation resolved",
      },
    });

    return "Conversation resolved";
  },
});
