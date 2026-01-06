import { v } from "convex/values";
import { defineTable } from "convex/server";

export const issues = defineTable({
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
  status: v.union(
    v.literal("open"),
    v.literal("closed"),
    v.literal("in_progress"),
    v.literal("on_hold"),
    v.literal("blocked"),
    v.literal("duplicate"),
    v.literal("wont_fix")
  ),
  description: v.string(),
  associatedWidgetConversations: v.array(v.id("widgetConversations")),
  duplicateOf: v.optional(v.id("issues")),
  blockedBy: v.optional(v.array(v.id("issues"))),
  blockedReason: v.optional(v.string()),
  wontFixReason: v.optional(v.string()),
  originalSource: v.union(v.literal("widget_conversation")),
})
  .index("byOrganizationId", ["organizationId"])
  .index("byTypeAndOrganizationId", ["type", "organizationId"])
  .index("byTitleAndOrganizationId", ["title", "organizationId"])
  .index("byStatusAndOrganizationId", ["status", "organizationId"]);
