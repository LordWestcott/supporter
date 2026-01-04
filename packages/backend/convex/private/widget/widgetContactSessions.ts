import { query } from "@workspace/backend/_generated/server.js";
import { ConvexError, v } from "convex/values";
import { userExistsInOrganization } from "../users.js";
import { CONVEX_ERROR_CODES } from "@workspace/backend/constants.js";

export const getOneByConversationId = query({
  args: {
    conversationId: v.id("widgetConversations"),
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

    const conversation = await ctx.db.get(args.conversationId);
    if (!conversation || conversation.organizationId !== organization._id) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Contact session not found",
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

    return contactSession;
  },
});
