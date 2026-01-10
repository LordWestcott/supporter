import { components, internal } from "@workspace/backend/_generated/api.js";
import {
  action,
  mutation,
  query,
} from "@workspace/backend/_generated/server.js";
import { supportAgent } from "@workspace/backend/system/ai/agents/supportAgent.js";
import { paginationOptsValidator } from "convex/server";
import { ConvexError, v } from "convex/values";
import { userExistsInOrganization } from "../users.js";
import { saveMessage } from "@convex-dev/agent";
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { OPERATOR_MESSAGE_ENHANCEMENT_PROMPT } from "@workspace/backend/system/ai/constants.js";
import {
  CONVEX_ERROR_CODES,
  WIDGET_CONVERSATION_AUTO_RESOLVE_DURATION_MS,
} from "@workspace/backend/constants.js";

export const enhanceResponse = action({
  args: {
    prompt: v.string(),
    threadId: v.string(),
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

    const subscription = await ctx.runQuery(
      internal.system.clerk_driven.subscriptions.getByOrganizationId,
      {
        organizationId: organization._id,
      }
    );
    if (subscription?.status !== "active") {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "Organization does not have an active subscription",
      });
    }

    //TODO: Idea - Add context of previous messages to the prompt.

    const response = await generateText({
      model: openai("gpt-4o-mini"),
      messages: [
        {
          role: "system",
          content: OPERATOR_MESSAGE_ENHANCEMENT_PROMPT,
        },

        {
          role: "user",
          content: args.prompt,
        },
      ],
    });

    return response.text;
  },
});

//This is a mutation not an action because we do not need to use the support agent. No effects are being used.
export const create = mutation({
  args: {
    messageText: v.string(),
    conversationId: v.id("widgetConversations"),
    externalOrganizationId: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "User not authenticated",
      });
    }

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
    if (!conversation) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Conversation not found",
      });
    }

    if (conversation.organizationId !== organization._id) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "Conversation does not belong to this organization",
      });
    }

    if (conversation.status === "resolved") {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.BAD_REQUEST,
        message: "Conversation resolved",
      });
    }

    if (conversation.status === "unresolved") {
      await ctx.db.patch(args.conversationId, {
        status: "escalated",
      });
    }

    await ctx.runMutation(
      internal.system.widget.widgetConversations.setWillAutoResolveAt,
      {
        threadId: conversation.threadId,
      }
    );

    await saveMessage(ctx, components.agent, {
      threadId: conversation.threadId,
      agentName: user.name ?? identity.familyName,
      message: {
        role: "assistant",
        content: args.messageText,
      },
    });
  },
});

export const getMany = query({
  args: {
    threadId: v.string(),
    externalOrganizationId: v.string(),
    paginationOpts: paginationOptsValidator, //This handles pagination for us.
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
      internal.system.widget.widgetConversations.getByThreadId,
      { threadId: args.threadId }
    );
    if (!conversation || conversation.organizationId !== organization._id) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "Conversation does not belong to this organization",
      });
    }

    const paginatedItems = await supportAgent.listMessages(ctx, {
      threadId: args.threadId,
      paginationOpts: args.paginationOpts,
    });

    return paginatedItems;
  },
});
