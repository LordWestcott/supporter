import { defineTable } from "convex/server";
import { v } from "convex/values";

export const widgetConversations = defineTable({
  threadId: v.string(),
  organizationId: v.id("organizations"),
  widgetContactSessionId: v.id("widgetContactSessions"),
  status: v.union(
    v.literal("unresolved"),
    v.literal("escalated"),
    v.literal("resolved")
  ),
  originallyResolvedAt: v.optional(v.number()),
  willAutoResolveAt: v.optional(v.number()),
  summary: v.optional(v.string()),
})
  .index("by_organization_id", ["organizationId"])
  .index("by_widget_contact_session_id", ["widgetContactSessionId"])
  .index("by_thread_id", ["threadId"])
  .index("by_status_and_organization_id", ["status", "organizationId"])
  .index("by_will_auto_resolve_at", ["willAutoResolveAt"]);
