import {
  internalMutation,
  internalQuery,
} from "@workspace/backend/_generated/server.js";
import { v } from "convex/values";

export const upsert = internalMutation({
  args: {
    organizationId: v.id("organizations"),
    status: v.union(
      v.literal("ended"),
      v.literal("canceled"),
      v.literal("abandoned"),
      v.literal("past_due"),
      v.literal("active"),
      v.literal("incomplete")
    ),
  },

  handler: async (ctx, args) => {
    const existingSubscription = await ctx.db
      .query("subscriptions")
      .withIndex("byOrganizationId", (q) =>
        q.eq("organizationId", args.organizationId)
      )
      .unique();
    if (existingSubscription) {
      await ctx.db.patch(existingSubscription._id, { status: args.status });
    } else {
      await ctx.db.insert("subscriptions", {
        organizationId: args.organizationId,
        status: args.status,
      });
    }
  },
});

export const getByOrganizationId = internalQuery({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("subscriptions")
      .withIndex("byOrganizationId", (q) =>
        q.eq("organizationId", args.organizationId)
      )
      .unique();
  },
});

export const getByOrganizationExternalId = internalQuery({
  args: { organizationExternalId: v.string() },
  handler: async (ctx, args) => {
    const organization = await ctx.db
      .query("organizations")
      .withIndex("byExternalId", (q) =>
        q.eq("externalId", args.organizationExternalId)
      )
      .unique();
    if (!organization) {
      return null;
    }
    return await ctx.db
      .query("subscriptions")
      .withIndex("byOrganizationId", (q) =>
        q.eq("organizationId", organization._id)
      )
      .unique();
  },
});
