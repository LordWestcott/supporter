import { action, query } from "@workspace/backend/_generated/server.js";
import { ConvexError, v } from "convex/values";
import { userExistsInOrganization } from "../users.js";
import { internal } from "@workspace/backend/_generated/api.js";
import rag from "@workspace/backend/system/ai/rag/rag.js";
import { EntryId } from "@convex-dev/rag";
import { Id, Doc } from "@workspace/backend/_generated/dataModel.js";
import { CONVEX_ERROR_CODES } from "@workspace/backend/constants.js";

export const listCategories = query({
  args: {
    externalOrganizationId: v.string(),
  },
  handler: async (
    ctx,
    args
  ): Promise<Array<{ _id: Id<"categories">; name: string }>> => {
    const {
      user,
      organization,
      membership,
    }: {
      user: Doc<"users">;
      organization: Doc<"organizations">;
      membership: Doc<"organizationMemberships">;
    } = await userExistsInOrganization(ctx, args.externalOrganizationId);
    if (!user || !organization || !membership) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "User does not exist in organization",
      });
    }

    const categories: Doc<"categories">[] = await ctx.db
      .query("categories")
      .withIndex("byOrganizationId", (q) =>
        q.eq("organizationId", organization._id)
      )
      .collect();

    return categories.map((cat: Doc<"categories">) => ({
      _id: cat._id,
      name: cat.name,
    }));
  },
});

export const addCategory = action({
  args: {
    name: v.string(),
    externalOrganizationId: v.string(),
  },
  handler: async (ctx, args): Promise<Id<"categories">> => {
    const {
      user,
      organization,
      membership,
    }: {
      user: Doc<"users">;
      organization: Doc<"organizations">;
      membership: Doc<"organizationMemberships">;
    } = await userExistsInOrganization(ctx, args.externalOrganizationId);
    if (!user || !organization || !membership) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "User does not exist in organization",
      });
    }

    const trimmedName = args.name.trim();

    // Check if category already exists
    const existingCategory: Doc<"categories"> | null = await ctx.runQuery(
      internal.system.files.categories.getCategoryByName,
      {
        organizationId: organization._id,
        name: trimmedName,
      }
    );

    if (existingCategory) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.CONFLICT,
        message: "Category already exists",
      });
    }

    const categoryId: Id<"categories"> = await ctx.runMutation(
      internal.system.files.categories.insertCategory,
      {
        organizationId: organization._id,
        name: trimmedName,
      }
    );

    return categoryId;
  },
});

export const removeCategory = action({
  args: {
    categoryId: v.id("categories"),
    externalOrganizationId: v.string(),
  },
  handler: async (ctx, args): Promise<{ deletedFilesCount: number }> => {
    const {
      user,
      organization,
      membership,
    }: {
      user: Doc<"users">;
      organization: Doc<"organizations">;
      membership: Doc<"organizationMemberships">;
    } = await userExistsInOrganization(ctx, args.externalOrganizationId);
    if (!user || !organization || !membership) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "User does not exist in organization",
      });
    }

    // Get the category to verify it belongs to the organization
    const category: Doc<"categories"> | null = await ctx.runQuery(
      internal.system.files.categories.getCategoryById,
      {
        categoryId: args.categoryId,
      }
    );

    if (!category || category.organizationId !== organization._id) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Category not found",
      });
    }

    // Get all files with this category
    const files: Doc<"files">[] = await ctx.runQuery(
      internal.system.files.files.listFilesByCategory,
      {
        organizationId: organization._id,
        categoryId: args.categoryId,
      }
    );

    // Delete all files associated with this category
    for (const file of files) {
      // Delete from storage
      try {
        await ctx.storage.delete(file.storageId);
      } catch (error) {
        console.error(`Failed to delete storage for file ${file._id}:`, error);
      }

      // Delete from RAG if entryId exists
      if (file.entryId) {
        try {
          const namespace = await rag.getNamespace(ctx, {
            namespace: organization._id,
          });
          if (namespace) {
            await rag.deleteAsync(ctx, {
              entryId: file.entryId as EntryId,
            });
          }
        } catch (error) {
          console.error(
            `Failed to delete RAG entry for file ${file._id}:`,
            error
          );
        }
      }

      // Delete file record from Convex
      await ctx.runMutation(internal.system.files.files.deleteFileData, {
        storageId: file.storageId,
      });
    }

    // Finally, delete the category itself
    await ctx.runMutation(internal.system.files.categories.deleteCategory, {
      categoryId: args.categoryId,
    });

    return { deletedFilesCount: files.length };
  },
});
