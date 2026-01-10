import { defineTable } from "convex/server";
import { v } from "convex/values";

export const widgetContactSessions = defineTable({
  name: v.string(),
  email: v.string(),
  organizationId: v.id("organizations"),
  expiresAt: v.number(),
  metadata: v.optional(
    v.object({
      userAgent: v.optional(v.string()),
      language: v.optional(v.string()),
      languages: v.optional(v.array(v.string())),
      platform: v.optional(v.string()),
      vendor: v.optional(v.string()),
      screenResolution: v.optional(
        v.object({
          width: v.number(),
          height: v.number(),
        })
      ),
      viewportSize: v.optional(
        v.object({
          width: v.number(),
          height: v.number(),
        })
      ),
      timezone: v.optional(v.string()),
      timezoneOffset: v.optional(v.number()),
      cookiesEnabled: v.optional(v.boolean()),
      referrer: v.optional(v.string()),
      currentUrl: v.optional(v.string()),
    })
  ),
})
  .index("by_organization_id", ["organizationId"])
  .index("by_expires_at", ["expiresAt"]);
