import { ConvexError, v } from "convex/values";
import { mutation, query } from "../../_generated/server.js";
import { supportAgent } from "../../system/ai/agents/supportAgent.js";
import { MessageDoc, saveMessage } from "@convex-dev/agent";
import { components, internal } from "@workspace/backend/_generated/api.js";
import { paginationOptsValidator } from "convex/server";
import { CONVEX_ERROR_CODES } from "@workspace/backend/constants.js";

export const getMany = query({
  args: {
    widgetContactSessionId: v.id("widgetContactSessions"),
    organizationId: v.id("organizations"),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    const contactSession = await ctx.db.get(args.widgetContactSessionId);
    if (
      !contactSession ||
      contactSession.expiresAt < Date.now() ||
      contactSession.organizationId !== args.organizationId
    ) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "Invalid session",
      });
    }

    const conversations = await ctx.db
      .query("widgetConversations")
      .withIndex("by_widget_contact_session_id", (q) =>
        q.eq("widgetContactSessionId", args.widgetContactSessionId)
      )
      .order("desc")
      .paginate(args.paginationOpts);

    const conversationsWithLastMessage = await Promise.all(
      conversations.page.map(async (conversation) => {
        let lastMessage: MessageDoc | null = null;
        const messages = await supportAgent.listMessages(ctx, {
          threadId: conversation.threadId,
          paginationOpts: {
            numItems: 1,
            cursor: null,
          },
        });
        if (messages.page.length > 0) {
          lastMessage = messages.page[0] ?? null;
        }
        return {
          _id: conversation._id,
          _creationTime: conversation._creationTime,
          status: conversation.status,
          organizationId: conversation.organizationId,
          threadId: conversation.threadId,
          lastMessage,
        };
      })
    );

    return {
      ...conversations,
      page: conversationsWithLastMessage,
    };
  },
});

export const getOne = query({
  args: {
    organizationId: v.id("organizations"),
    conversationId: v.id("widgetConversations"),
    widgetContactSessionId: v.id("widgetContactSessions"),
  },
  handler: async (ctx, args) => {
    const contactSession = await ctx.db.get(args.widgetContactSessionId);
    if (
      !contactSession ||
      contactSession.expiresAt < Date.now() ||
      contactSession.organizationId !== args.organizationId
    ) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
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
        code: CONVEX_ERROR_CODES.NOT_FOUND,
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
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "Invalid session",
      });
    }

    const widgetSettings = await ctx.db
      .query("widgetSettings")
      .withIndex(
        "by_organization_id",
        (
          q //TODO: implement project scope, so organizations can have multiple widgets.
        ) => q.eq("organizationId", args.organizationId)
      )
      .unique();

    const { threadId } = await supportAgent.createThread(ctx, {
      userId: args.organizationId,
    });

    await ctx.runMutation(
      internal.system.widget.widgetContactSessions.refreshSession,
      {
        widgetContactSessionId: args.widgetContactSessionId,
      }
    );

    await saveMessage(ctx, components.agent, {
      threadId,
      message: {
        role: "assistant",
        content:
          widgetSettings?.greetMessage ?? "Hello! How can I help you today?",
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
