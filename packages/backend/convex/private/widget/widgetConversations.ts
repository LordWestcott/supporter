import { ConvexError, v } from "convex/values";
import { action, internalMutation, query } from "../../_generated/server.js";
import { supportAgent } from "../../system/ai/agents/supportAgent.js";
import { paginationOptsValidator, PaginationResult } from "convex/server";
import { Doc } from "@workspace/backend/_generated/dataModel.js";
import { MessageDoc } from "@convex-dev/agent";
import { userExistsInOrganization } from "../users.js";
import { CONVEX_ERROR_CODES } from "@workspace/backend/constants.js";
import { api, internal } from "@workspace/backend/_generated/api.js";

export const updateStatus = action({
  args: {
    conversationId: v.id("widgetConversations"),
    status: v.union(
      v.literal("unresolved"),
      v.literal("escalated"),
      v.literal("resolved")
    ),
    externalOrganizationId: v.string(),
  },
  handler: async (ctx, args) => {
    const { user, organization, membership } = await userExistsInOrganization(
      ctx,
      args.externalOrganizationId
    );
    if (!user || !organization || !membership) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "User does not exist in organization",
      });
    }

    const conversation = await ctx.runQuery(
      api.private.widget.widgetConversations.getOne,
      {
        widgetConversationId: args.conversationId,
        externalOrganizationId: args.externalOrganizationId,
      }
    );

    if (!conversation || conversation.organizationId !== organization._id) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Conversation not found",
      });
    }

    if (conversation.status === args.status) {
      return;
    }

    if (args.status === "resolved") {
      await ctx.runAction(
        internal.system.widget.widgetConversations
          .conversationResolvedForAnalysis,
        {
          threadId: conversation.threadId,
        }
      );
    } else {
      await ctx.runMutation(
        internal.private.widget.widgetConversations.mutateStatus,
        {
          conversationId: args.conversationId,
          status: args.status,
          organizationId: organization._id,
        }
      );
    }
  },
});

export const mutateStatus = internalMutation({
  args: {
    conversationId: v.id("widgetConversations"),
    status: v.union(
      v.literal("unresolved"),
      v.literal("escalated"),
      v.literal("resolved")
    ),
    organizationId: v.id("organizations"),
  },
  handler: async (ctx, args) => {
    const conversation = await ctx.db.get(args.conversationId);
    if (!conversation || conversation.organizationId !== args.organizationId) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Conversation not found",
      });
    }

    await ctx.db.patch(args.conversationId, {
      status: args.status,
    });

    return conversation;
  },
});

export const getOne = query({
  args: {
    widgetConversationId: v.id("widgetConversations"),
    externalOrganizationId: v.string(),
  },
  handler: async (ctx, args) => {
    const { user, organization, membership } = await userExistsInOrganization(
      ctx,
      args.externalOrganizationId
    );
    if (!user || !organization || !membership) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "User does not exist in organization",
      });
    }

    const conversation = await ctx.db.get(args.widgetConversationId);
    if (!conversation || conversation.organizationId !== organization._id) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Conversation not found",
      });
    }

    const contactSession = await ctx.db.get(
      conversation.widgetContactSessionId
    );
    if (!contactSession || contactSession.organizationId !== organization._id) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Contact session not found",
      });
    }

    return {
      ...conversation,
      contactSession,
    };
  },
});

export const getMany = query({
  args: {
    externalOrganizationId: v.string(),
    paginationOpts: paginationOptsValidator,
    status: v.optional(
      v.union(
        v.literal("unresolved"),
        v.literal("escalated"),
        v.literal("resolved")
      )
    ),
  },
  handler: async (ctx, args) => {
    const { user, organization, membership } = await userExistsInOrganization(
      ctx,
      args.externalOrganizationId
    );
    if (!user || !organization || !membership) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "User does not exist in organization",
      });
    }

    //TODO: User must have correct permissions to access resource in convex.

    let conversations: PaginationResult<Doc<"widgetConversations">>;

    if (args.status) {
      conversations = await ctx.db
        .query("widgetConversations")
        .withIndex("by_status_and_organization_id", (q) =>
          q
            .eq("status", args.status as Doc<"widgetConversations">["status"])
            .eq("organizationId", organization._id)
        )
        .order("desc")
        .paginate(args.paginationOpts);
    } else {
      conversations = await ctx.db
        .query("widgetConversations")
        .withIndex("by_organization_id", (q) =>
          q.eq("organizationId", organization._id)
        )
        .order("desc")
        .paginate(args.paginationOpts);
    }

    const conversationsWithAdditionalData = await Promise.all(
      conversations.page.map(async (conversation) => {
        const contactSession = await ctx.db.get(
          conversation.widgetContactSessionId
        );
        if (!contactSession) {
          return null;
        }

        const messages = await supportAgent.listMessages(ctx, {
          threadId: conversation.threadId,
          paginationOpts: {
            numItems: 1,
            cursor: null,
          },
        });
        const lastMessage: MessageDoc | null =
          messages.page.length > 0 ? (messages.page[0] ?? null) : null;

        return {
          ...conversation,
          lastMessage,
          contactSession,
        };
      })
    );

    const validConversations = conversationsWithAdditionalData.filter(
      (conv): conv is NonNullable<typeof conv> => conv !== null
    );

    return {
      ...conversations,
      page: validConversations,
    };
  },
});
