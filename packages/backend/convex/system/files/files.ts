import {
  internalMutation,
  internalQuery,
} from "@workspace/backend/_generated/server.js";
import { ConvexError, v } from "convex/values";
import { paginationOptsValidator } from "convex/server";

export const insertFileData = internalMutation({
  args: {
    storageId: v.id("_storage"),
    entryId: v.optional(v.string()),
    organizationId: v.id("organizations"),
    uploadedByUserId: v.id("users"),
    filename: v.string(),
    mimeType: v.string(),
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const {
      storageId,
      entryId,
      organizationId,
      uploadedByUserId,
      filename,
      mimeType,
      category,
    } = args;

    const file = await ctx.db
      .query("files")
      .withIndex("byStorageId", (q) => q.eq("storageId", storageId))
      .unique();
    if (file) {
      throw new ConvexError({
        code: "CONFLICT",
        message: "File already exists",
      });
    }

    const newFileId = await ctx.db.insert("files", {
      storageId,
      entryId,
      organizationId,
      uploadedByUserId,
      filename,
      mimeType,
      category,
    });

    return {
      fileId: newFileId,
      storageId,
      entryId,
      organizationId,
      uploadedByUserId,
      filename,
      mimeType,
      category,
    };
  },
});

export const getFileByEntryId = internalQuery({
  args: {
    entryId: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("files")
      .withIndex("byEntryId", (q) => q.eq("entryId", args.entryId))
      .unique();
  },
});

export const getFileByStorageId = internalQuery({
  args: {
    storageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("files")
      .withIndex("byStorageId", (q) => q.eq("storageId", args.storageId))
      .unique();
  },
});

export const listFilesForOrganizationInternal = internalQuery({
  args: {
    organizationId: v.id("organizations"),
    category: v.optional(v.string()),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    const query = ctx.db
      .query("files")
      .withIndex("byOrganizationIdAndCategory", (q) =>
        q
          .eq("organizationId", args.organizationId)
          .eq("category", args.category ?? undefined)
      );

    const results = await query.order("desc").paginate(args.paginationOpts);

    return results;
  },
});

export const deleteFileData = internalMutation({
  args: {
    storageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    const file = await ctx.db
      .query("files")
      .withIndex("byStorageId", (q) => q.eq("storageId", args.storageId))
      .unique();
    if (!file) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "File not found",
      });
    }
    await ctx.db.delete(file._id);
  },
});
