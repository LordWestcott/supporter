import {
  action,
  query,
  QueryCtx,
} from "@workspace/backend/_generated/server.js";
import { ConvexError, v } from "convex/values";
import { userExistsInOrganization } from "../users.js";
import { internal } from "@workspace/backend/_generated/api.js";
import { paginationOptsValidator } from "convex/server";
import { formatFileSize } from "@workspace/backend/lib/fileUtils.js";
import { Id } from "@workspace/backend/_generated/dataModel.js";
import { CONVEX_ERROR_CODES } from "@workspace/backend/constants.js";

export const storeFile = action({
  args: {
    bytes: v.bytes(),
    filename: v.string(),
    mimeType: v.string(),
    externalOrganizationId: v.string(),
    categoryId: v.optional(v.id("categories")),
  },
  handler: async (ctx, args) => {
    const { bytes, filename, mimeType, externalOrganizationId, categoryId } =
      args;
    const { user, organization, membership } = await userExistsInOrganization(
      ctx,
      externalOrganizationId
    );
    if (!user || !organization || !membership) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "User does not exist in organization",
      });
    }

    const subscription = await ctx.runQuery(
      internal.system.clerk_driven.subscriptions.getByOrganizationId,
      {
        organizationId: organization._id,
      }
    );
    if (!subscription || subscription?.status !== "active") {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "Organization does not have an active subscription",
      });
    }

    const blob = new Blob([bytes], { type: mimeType });
    const storageId = await ctx.storage.store(blob);
    await ctx.runMutation(internal.system.files.files.insertFileData, {
      storageId,
      entryId: undefined,
      organizationId: organization._id,
      uploadedByUserId: user._id,
      filename,
      mimeType,
      categoryId,
    });
  },
});

export const deleteFile = action({
  args: {
    storageId: v.id("_storage"),
    externalOrganizationId: v.string(),
  },
  handler: async (ctx, args) => {
    const { user, organization, membership } = await userExistsInOrganization(
      ctx,
      args.externalOrganizationId
    );
    if (!user || !organization || !membership) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "User does not exist in organization",
      });
    }

    const file = await ctx.runQuery(
      internal.system.files.files.getFileByStorageId,
      {
        storageId: args.storageId,
      }
    );
    if (!file || file.organizationId !== organization._id) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "File not found",
      });
    }

    await ctx.runMutation(internal.system.files.files.deleteFileData, {
      storageId: args.storageId,
    });
    await ctx.storage.delete(args.storageId);
  },
});

export type PublicFile = {
  id: Id<"files">;
  name: string;
  type: string;
  size: string;
  status: "ready";
  url: string | null;
  category?: string;
};

async function convertFileToPublicFile(
  ctx: QueryCtx,
  file: {
    _id: Id<"files">;
    storageId: Id<"_storage">;
    filename: string;
    mimeType: string;
    categoryId?: Id<"categories">;
  }
): Promise<PublicFile> {
  let fileSize = "unknown";

  try {
    const storageMetadata = await ctx.db.system.get(file.storageId);
    if (storageMetadata) {
      fileSize = formatFileSize(storageMetadata.size);
    }
  } catch (error) {
    console.error("Failed to get storage metadata: ", error);
  }

  const fileName = file.filename || "Unknown";
  const extension = fileName.split(".").pop()?.toLowerCase() || "txt";

  const url = await ctx.storage.getUrl(file.storageId);

  // Get category name if categoryId exists
  let categoryName: string | undefined = undefined;
  if (file.categoryId) {
    try {
      const category = await ctx.db.get(file.categoryId);
      if (category) {
        categoryName = category.name;
      }
    } catch (error) {
      console.error("Failed to get category: ", error);
    }
  }

  return {
    id: file._id,
    name: fileName,
    type: extension,
    size: fileSize,
    status: "ready",
    url,
    category: categoryName,
  };
}

export const listFilesForOrganization = query({
  args: {
    externalOrganizationId: v.string(),
    categoryId: v.optional(v.id("categories")),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (
    ctx,
    args
  ): Promise<{
    page: PublicFile[];
    isDone: boolean;
    continueCursor: string;
  }> => {
    const { user, organization, membership } = await userExistsInOrganization(
      ctx,
      args.externalOrganizationId
    );
    if (!user || !organization || !membership) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "User does not exist in organization",
      });
    }

    const query = ctx.db
      .query("files")
      .withIndex("byOrganizationIdAndCategory", (q) =>
        q
          .eq("organizationId", organization._id)
          .eq("categoryId", args.categoryId ?? undefined)
      );

    const results = await query.order("desc").paginate(args.paginationOpts);

    const files: PublicFile[] = await Promise.all(
      results.page.map((file) => convertFileToPublicFile(ctx, file))
    );

    return {
      page: files,
      isDone: results.isDone,
      continueCursor: results.continueCursor,
    };
  },
});
