import { ConvexError, v } from "convex/values";
import { internalQuery } from "../../_generated/server.js";

export const getByThreadId = internalQuery({
  args: { threadId: v.string() },
  handler: async (ctx, args) => {
    const conversation = await ctx.db
      .query("widgetConversations")
      .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
      .unique();

    if (!conversation) {
      throw new ConvexError({
        code: "NOT_FOUND", //TODO: This should be defined as constants - along with all other ConvexError.Code usages...
        message: "Conversation not found",
      });
    }

    return conversation;
  },
});
