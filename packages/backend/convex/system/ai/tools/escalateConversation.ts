import { createTool } from "@convex-dev/agent";
import { internal } from "@workspace/backend/_generated/api.js";
import z from "zod";
import { supportAgent } from "../agents/supportAgent.js";

export const escalateConversation = createTool({
  description: "Escalate a conversation",
  args: z.object({}),
  handler: async (ctx, args) => {
    if (!ctx.threadId) {
      return "Missing thread ID";
    }

    await ctx.runMutation(internal.system.widget.widgetConversations.escalate, {
      threadId: ctx.threadId,
    });

    await supportAgent.saveMessage(ctx, {
      threadId: ctx.threadId,
      message: {
        role: "assistant",
        content: "Conversation escalated to a human agent",
      },
    });

    return "Conversation escalated";
  },
});
