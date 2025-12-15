import {
  internalMutation,
  internalQuery,
  query,
} from "../_generated/server.js";
import { UserJSON } from "@clerk/backend";
import { v, Validator } from "convex/values";
import { internal } from "../_generated/api.js";
import type { Doc } from "../_generated/dataModel.js";

export const getUserByExternalId = internalQuery({
  args: { externalId: v.string() },
  handler: async (ctx, { externalId }) => {
    return await ctx.db
      .query("users")
      .withIndex("byExternalId", (q) => q.eq("externalId", externalId))
      .unique();
  },
});

export const upsertFromClerk = internalMutation({
  args: { data: v.any() as Validator<UserJSON> }, // no runtime validation, trust Clerk
  async handler(ctx, { data }) {
    const userAttributes = {
      name: `${data.first_name} ${data.last_name}`,
      externalId: data.id,
    };

    const user = await ctx.runQuery(
      internal.clerk_driven.users.getUserByExternalId,
      { externalId: data.id }
    );
    if (user === null) {
      await ctx.db.insert("users", userAttributes);
    } else {
      await ctx.db.patch(user._id, userAttributes);
    }
  },
});

export const deleteFromClerk = internalMutation({
  args: { clerkUserId: v.string() },
  async handler(ctx, { clerkUserId }) {
    // Look up by external ID (Clerk user ID)
    const user = await ctx.runQuery(
      internal.clerk_driven.users.getUserByExternalId,
      { externalId: clerkUserId }
    );

    if (user === null) {
      // User doesn't exist - this is fine for idempotent deletes
      // It may have already been deleted or never created
      console.log(
        `User with Clerk ID ${clerkUserId} not found - may have already been deleted`
      );
      return;
    }
    await ctx.db.delete(user._id);
  },
});

export const getCurrentUser = query({
  args: {},
  handler: async (ctx): Promise<Doc<"users"> | null> => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) {
      return null;
    }
    return await ctx.runQuery(internal.clerk_driven.users.getUserByExternalId, {
      externalId: identity.subject,
    });
  },
});
