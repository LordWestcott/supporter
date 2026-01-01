import { saveMessage } from "@convex-dev/agent";
import { components, internal } from "@workspace/backend/_generated/api.js";
import { action, query } from "@workspace/backend/_generated/server.js";
import { supportAgent } from "@workspace/backend/system/ai/agents/supportAgent.js";
import { escalateConversation } from "@workspace/backend/system/ai/tools/escalateConversation.js";
import { resolveConversation } from "@workspace/backend/system/ai/tools/resolveConversation.js";
import { search } from "@workspace/backend/system/ai/tools/search.js";
import { paginationOptsValidator } from "convex/server";
import { ConvexError, v } from "convex/values";

export const create = action({
  args: {
    prompt: v.string(),
    threadId: v.string(),
    widgetContactSessionId: v.id("widgetContactSessions"),
  },
  handler: async (ctx, args) => {
    const contactSession = await ctx.runQuery(
      internal.system.widget.widgetContactSessions.getOne,
      { widgetContactSessionId: args.widgetContactSessionId }
    );
    if (!contactSession) {
      throw new ConvexError({
        code: "UNAUTHORIZED", //TODO: This should be defined as constants - along with all other ConvexError.Code usages...
        message: "Invalid contact session",
      });
    }

    if (contactSession.expiresAt < Date.now()) {
      throw new ConvexError({
        code: "UNAUTHORIZED", //TODO: This should be defined as constants - along with all other ConvexError.Code usages...
        message: "Contact session expired",
      });
    }

    const conversation = await ctx.runQuery(
      internal.system.widget.widgetConversations.getByThreadId,
      { threadId: args.threadId }
    );
    if (!conversation) {
      throw new ConvexError({
        code: "NOT_FOUND", //TODO: This should be defined as constants - along with all other ConvexError.Code usages...
        message: "Conversation not found",
      });
    }

    if (conversation.widgetContactSessionId !== args.widgetContactSessionId) {
      throw new ConvexError({
        code: "UNAUTHORIZED", //TODO: This should be defined as constants - along with all other ConvexError.Code usages...
        message: "Conversation does not belong to this contact session",
      });
    }

    if (conversation.status === "resolved") {
      throw new ConvexError({
        code: "BAD_REQUEST", //TODO: This should be defined as constants - along with all other ConvexError.Code usages...
        message: "Conversation resolved",
      });
    }

    //TODO: Implement subscription check.

    const shouldTriggerAgent = conversation.status === "unresolved";

    if (shouldTriggerAgent) {
      await supportAgent.generateText(
        ctx,
        { threadId: args.threadId },
        {
          prompt: args.prompt,
          tools: {
            resolveConversation,
            escalateConversation,
            search,
          },
        }
      );
    } else {
      await saveMessage(ctx, components.agent, {
        threadId: args.threadId,
        message: {
          role: "user",
          content: args.prompt,
        },
      });
    }
  },
});

export const getMany = query({
  args: {
    threadId: v.string(),
    paginationOpts: paginationOptsValidator, //This handles pagination for us.
    widgetContactSessionId: v.id("widgetContactSessions"),
  },
  handler: async (ctx, args) => {
    const contactSession = await ctx.runQuery(
      internal.system.widget.widgetContactSessions.getOne,
      { widgetContactSessionId: args.widgetContactSessionId }
    );
    if (!contactSession) {
      throw new ConvexError({
        code: "UNAUTHORIZED", //TODO: This should be defined as constants - along with all other ConvexError.Code usages...
        message: "Invalid contact session",
      });
    }

    if (contactSession.expiresAt < Date.now()) {
      throw new ConvexError({
        code: "UNAUTHORIZED", //TODO: This should be defined as constants - along with all other ConvexError.Code usages...
        message: "Contact session expired",
      });
    }

    const conversation = await ctx.runQuery(
      internal.system.widget.widgetConversations.getByThreadId,
      { threadId: args.threadId }
    );
    if (
      !conversation ||
      conversation.widgetContactSessionId !== args.widgetContactSessionId
    ) {
      throw new ConvexError({
        code: "UNAUTHORIZED", //TODO: This should be defined as constants - along with all other ConvexError.Code usages...
        message: "Conversation does not belong to this session",
      });
    }

    const paginatedItems = await supportAgent.listMessages(ctx, {
      threadId: args.threadId,
      paginationOpts: args.paginationOpts,
    });

    return paginatedItems;
  },
});
