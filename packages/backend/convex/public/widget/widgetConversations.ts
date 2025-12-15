import { ConvexError, v } from "convex/values";
import { mutation, query } from "../../_generated/server.js";
import { supportAgent } from "../../system/ai/agents/supportAgent.js";
import { saveMessage } from "@convex-dev/agent";
import { components } from "@workspace/backend/_generated/api.js";

export const getOne = query({
  args: {
    organizationId: v.id("organizations"),
    conversationId: v.id("widgetConversations"),
    widgetContactSessionId: v.id("widgetContactSessions"),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.widgetContactSessionId);
    if (
      !session ||
      session.expiresAt < Date.now() ||
      session.organizationId !== args.organizationId
    ) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Invalid session",
      });
    }

    const conversation = await ctx.db.get(args.conversationId);
    if (
      !conversation ||
      conversation.organizationId !== args.organizationId ||
      conversation.widgetContactSessionId !== args.widgetContactSessionId
    ) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Conversation not found",
      });
    }

    //Public endpoint, so be careful what data we return.
    return {
      _id: conversation._id,
      status: conversation.status,
      threadId: conversation.threadId,
    };
  },
});

export const create = mutation({
  args: {
    organizationId: v.id("organizations"),
    widgetContactSessionId: v.id("widgetContactSessions"),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.widgetContactSessionId);
    if (
      !session ||
      session.expiresAt < Date.now() ||
      session.organizationId !== args.organizationId
    ) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Invalid session",
      });
    }

    const { threadId } = await supportAgent.createThread(ctx, {
      userId: args.organizationId,
    });

    await saveMessage(ctx, components.agent, {
      threadId,
      message: {
        role: "assistant",
        //  TODO: Later modify to widget settings' initial message.
        content: "Hello! How can I help you today?",
      },
    });

    const conversationId = await ctx.db.insert("widgetConversations", {
      organizationId: args.organizationId,
      widgetContactSessionId: args.widgetContactSessionId,
      threadId,
      status: "unresolved",
    });

    return conversationId;
  },
});
