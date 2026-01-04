import { v } from "convex/values";
import { mutation } from "../../_generated/server.js";
import { WIDGET_CONTACT_SESSION_DURATION_MS } from "@workspace/backend/constants.js";

export const create = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    organizationId: v.id("organizations"),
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
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const expiresAt = now + WIDGET_CONTACT_SESSION_DURATION_MS;

    // Ensure organization exists.
    const organization = await ctx.db.get(args.organizationId);
    if (!organization) {
      throw new Error("Organization not found");
    }

    const contactSessionId = await ctx.db.insert("widgetContactSessions", {
      name: args.name,
      email: args.email,
      organizationId: args.organizationId,
      expiresAt,
      metadata: args.metadata,
    });

    return contactSessionId;
  },
});

export const validateContactSession = mutation({
  args: {
    widgetContactSessionId: v.id("widgetContactSessions"),
  },
  handler: async (ctx, args) => {
    const widgetContactSession = await ctx.db.get(args.widgetContactSessionId);
    if (!widgetContactSession) {
      return { valid: false, reason: "Widget contact session not found" };
    }

    if (widgetContactSession.expiresAt < Date.now()) {
      return { valid: false, reason: "Contact session expired" };
    }

    return { valid: true, widgetContactSession };
  },
});
