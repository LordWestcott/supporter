import {
  internalMutation,
  internalQuery,
} from "@workspace/backend/_generated/server.js";
import { CONVEX_ERROR_CODES } from "@workspace/backend/constants.js";
import { ConvexError, v } from "convex/values";

export const insertCategory = internalMutation({
  args: {
    organizationId: v.id("organizations"),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const categoryId = await ctx.db.insert("categories", {
      organizationId: args.organizationId,
      name: args.name,
    });

    return categoryId;
  },
});

export const getCategoryById = internalQuery({
  args: {
    categoryId: v.id("categories"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.categoryId);
  },
});

export const getCategoryByName = internalQuery({
  args: {
    organizationId: v.id("organizations"),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("categories")
      .withIndex("byOrganizationIdAndName", (q) =>
        q.eq("organizationId", args.organizationId).eq("name", args.name)
      )
      .unique();
  },
});

export const deleteCategory = internalMutation({
  args: {
    categoryId: v.id("categories"),
  },
  handler: async (ctx, args) => {
    const category = await ctx.db.get(args.categoryId);
    if (!category) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Category not found",
      });
    }
    await ctx.db.delete(args.categoryId);
  },
});
