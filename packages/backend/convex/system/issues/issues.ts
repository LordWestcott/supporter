import {
  internalMutation,
  internalQuery,
} from "@workspace/backend/_generated/server.js";
import { CONVEX_ERROR_CODES } from "@workspace/backend/constants.js";
import { ConvexError, v } from "convex/values";

export const getManyActive = internalQuery({
  args: {
    organizationId: v.id("organizations"),
  },
  handler: async (ctx, args) => {
    const issues = await ctx.db
      .query("issues")
      .withIndex("byStatusAndOrganizationId", (q) =>
        q.eq("status", "open").eq("organizationId", args.organizationId)
      )
      .collect();

    const activeIssues = issues.filter(
      (issue) =>
        issue.status === "open" ||
        issue.status === "in_progress" ||
        issue.status === "on_hold" ||
        issue.status === "blocked"
    );
    return activeIssues;
  },
});

export const createIssue = internalMutation({
  args: {
    organizationId: v.id("organizations"),
    title: v.string(),
    type: v.union(
      v.literal("bug"),
      v.literal("feature"),
      v.literal("task"),
      v.literal("docs"),
      v.literal("ops"),
      v.literal("security"),
      v.literal("perf"),
      v.literal("ux")
    ),
    description: v.string(),
    originalSource: v.union(v.literal("widget_conversation")),
  },
  handler: async (ctx, args) => {
    const newIssueId = await ctx.db.insert("issues", {
      organizationId: args.organizationId,
      title: args.title,
      type: args.type,
      description: args.description,
      associatedWidgetConversations: [],
      status: "open",
      originalSource: args.originalSource,
    });
    return {
      issueId: newIssueId,
    };
  },
});

export const associateExistingIssueWithConversation = internalMutation({
  args: {
    issueId: v.id("issues"),
    conversationId: v.id("widgetConversations"),
  },
  handler: async (ctx, args) => {
    const issue = await ctx.db.get(args.issueId);
    if (!issue) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Issue not found",
      });
    }
    await ctx.db.patch(issue._id, {
      associatedWidgetConversations: [
        ...issue.associatedWidgetConversations,
        args.conversationId,
      ],
    });
    return {
      issueId: issue._id,
      conversationId: args.conversationId,
    };
  },
});
