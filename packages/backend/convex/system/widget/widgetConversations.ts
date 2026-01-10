import { ConvexError, v } from "convex/values";
import {
  internalAction,
  internalMutation,
  internalQuery,
} from "../../_generated/server.js";
import { supportAgent } from "../ai/agents/supportAgent.js";
import {
  CONVEX_ERROR_CODES,
  WIDGET_CONVERSATION_AUTO_RESOLVE_DURATION_MS,
} from "@workspace/backend/constants.js";
import { internal } from "@workspace/backend/_generated/api.js";

export const escalate = internalMutation({
  args: {
    threadId: v.string(),
  },
  handler: async (ctx, args) => {
    const conversation = await ctx.db
      .query("widgetConversations")
      .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
      .unique();

    if (!conversation) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Conversation not found",
      });
    }

    await ctx.db.patch(conversation._id, {
      status: "escalated",
    });
  },
});

//Anything that resolves a conversation should call this action not the setConversationResolved mutation directly.
export const conversationResolvedForAnalysis = internalAction({
  args: {
    threadId: v.string(),
  },
  handler: async (ctx, args) => {
    const conversation = await ctx.runQuery(
      internal.system.widget.widgetConversations.getByThreadId,
      {
        threadId: args.threadId,
      }
    );

    if (!conversation) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Conversation not found",
      });
    }

    let shouldSummarizeConversation = false;
    if (!conversation.originallyResolvedAt) {
      shouldSummarizeConversation = true;
    }

    await ctx.runMutation(
      internal.system.widget.widgetConversations.setConversationResolved,
      {
        threadId: args.threadId,
      }
    );

    if (shouldSummarizeConversation) {
      await ctx.scheduler.runAfter(
        0,
        internal.system.widget.widgetConversationAnalysis
          .stepOne_summarizeConversation,
        {
          threadId: args.threadId,
        }
      );
    }
  },
});

/**
 * Set the conversation status to resolved and set the originallyResolvedAt timestamp.
 *
 *  !!!!DO NOT CALL THIS MUTATION DIRECTLY. CALL THE `conversationResolvedForAnalysis` ACTION INSTEAD.!!!!
 * @param args - The arguments for the mutation.
 * @param args.threadId - The thread ID of the conversation to set resolved.
 */
export const setConversationResolved = internalMutation({
  args: {
    threadId: v.string(),
  },
  handler: async (ctx, args) => {
    const conversation = await ctx.db
      .query("widgetConversations")
      .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
      .unique();

    if (!conversation) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Conversation not found",
      });
    }

    await ctx.db.patch(conversation._id, {
      status: "resolved",
      originallyResolvedAt: conversation.originallyResolvedAt || Date.now(),
    });
  },
});

export const getByThreadId = internalQuery({
  args: { threadId: v.string() },
  handler: async (ctx, args) => {
    const conversation = await ctx.db
      .query("widgetConversations")
      .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
      .unique();

    if (!conversation) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Conversation not found",
      });
    }

    return conversation;
  },
});

export const saveSearchMessage = internalAction({
  args: {
    threadId: v.string(),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    await supportAgent.saveMessage(ctx, {
      threadId: args.threadId,
      message: {
        role: "assistant",
        content: args.content,
      },
    });
  },
});

export const saveConversationSummary = internalMutation({
  args: {
    threadId: v.string(),
    summary: v.string(),
  },
  handler: async (ctx, args) => {
    const conversation = await ctx.db
      .query("widgetConversations")
      .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
      .unique();

    if (!conversation) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Conversation not found",
      });
    }

    await ctx.db.patch(conversation._id, {
      summary: args.summary,
    });
  },
});

export const setWillAutoResolveAt = internalMutation({
  args: {
    threadId: v.string(),
  },
  handler: async (ctx, args) => {
    const conversation = await ctx.db
      .query("widgetConversations")
      .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
      .unique();

    if (!conversation) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Conversation not found",
      });
    }

    //TODO: Add this to configuration for organizations.
    await ctx.db.patch(conversation._id, {
      willAutoResolveAt:
        Date.now() + WIDGET_CONVERSATION_AUTO_RESOLVE_DURATION_MS,
    });
  },
});

export const clearWillAutoResolveAt = internalMutation({
  args: {
    threadId: v.string(),
  },
  handler: async (ctx, args) => {
    const conversation = await ctx.db
      .query("widgetConversations")
      .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
      .unique();

    if (!conversation) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Conversation not found",
      });
    }

    await ctx.db.patch(conversation._id, {
      willAutoResolveAt: undefined,
    });
  },
});

export const getConversationsToAutoResolve = internalQuery({
  handler: async (ctx) => {
    return await ctx.db
      .query("widgetConversations")
      .withIndex("by_will_auto_resolve_at", (q) =>
        q.lt("willAutoResolveAt", Date.now())
      )
      .collect();
  },
});

export const checkForAutoResolvedConversations = internalAction({
  handler: async (ctx) => {
    const conversations = await ctx.runQuery(
      internal.system.widget.widgetConversations.getConversationsToAutoResolve
    );
    for (const conversation of conversations) {
      await ctx.runAction(
        internal.system.widget.widgetConversations
          .conversationResolvedForAnalysis,
        {
          threadId: conversation.threadId,
        }
      );
    }
  },
});
