import { ConvexError, v } from "convex/values";
import { query } from "../../_generated/server.js";
import { supportAgent } from "../../system/ai/agents/supportAgent.js";
import { MessageDoc } from "@convex-dev/agent";
import { internal } from "@workspace/backend/_generated/api.js";
import { paginationOptsValidator, PaginationResult } from "convex/server";
import { Doc } from "@workspace/backend/_generated/dataModel.js";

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
    //User must exist in convex.
    const user = await ctx.runQuery(internal.private.users.getCurrent);
    if (!user) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Invalid session",
      });
    }

    //Organization must exist in convex.
    const organization = await ctx.runQuery(
      internal.system.clerk_driven.organizations.getByExternalId,
      { externalId: args.externalOrganizationId }
    );
    if (!organization) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Invalid session",
      });
    }

    //User must be a member of the organization in convex.
    const membership = await ctx.runQuery(
      internal.system.clerk_driven.organizationMemberships
        .getMembershipByExternalOrganizationIdAndExternalUserId,
      {
        externalOrganizationId: args.externalOrganizationId,
        externalUserId: user.externalId,
      }
    );
    if (!membership) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Invalid session",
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
        let lastMessage: MessageDoc | null = null;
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
        if (messages.page.length > 0) {
          lastMessage = messages.page[0] ?? null;
        }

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
