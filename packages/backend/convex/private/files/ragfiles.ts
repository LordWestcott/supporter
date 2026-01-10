import {
  action,
  query,
  QueryCtx,
} from "@workspace/backend/_generated/server.js";
import { ConvexError, v } from "convex/values";
import { userExistsInOrganization } from "../users.js";
import {
  contentHashFromArrayBuffer,
  Entry,
  EntryId,
  guessMimeTypeFromContents,
  guessMimeTypeFromExtension,
} from "@convex-dev/rag";
import { extractTextContent } from "@workspace/backend/lib/extractTextContent.js";
import rag from "@workspace/backend/system/ai/rag/rag.js";
import { internal } from "@workspace/backend/_generated/api.js";
import { paginationOptsValidator } from "convex/server";
import { Id } from "@workspace/backend/_generated/dataModel.js";
import { CONVEX_ERROR_CODES } from "@workspace/backend/constants.js";
import { formatFileSize } from "@workspace/backend/lib/fileUtils.js";

function guessMimeType(filename: string, bytes: ArrayBuffer): string {
  return (
    guessMimeTypeFromExtension(filename) ||
    guessMimeTypeFromContents(bytes) ||
    "application/octet-stream"
  );
}

export const addRAGFile = action({
  args: {
    bytes: v.bytes(),
    filename: v.string(),
    mimeType: v.string(),
    externalOrganizationId: v.string(),
    categoryId: v.optional(v.id("categories")),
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

    const { bytes, filename, categoryId } = args;

    // Get category name if categoryId is provided (for RAG metadata)
    let categoryName: string | null = null;
    if (categoryId) {
      const category = await ctx.runQuery(
        internal.system.files.categories.getCategoryById,
        {
          categoryId,
        }
      );
      if (category && category.organizationId === organization._id) {
        categoryName = category.name;
      }
    }

    const mimeType = args.mimeType || guessMimeType(filename, bytes);
    const blob = new Blob([bytes], { type: mimeType });

    const storageId = await ctx.storage.store(blob);

    const text = await extractTextContent(ctx, {
      storageId,
      filename,
      bytes,
      mimeType,
    });

    const { entryId, created } = await rag.add(ctx, {
      namespace: organization._id, //This will ensure that organizations cannot see other organizations data. If namespace is not provided, it will be considered global.
      text,
      key: filename,
      title: filename,
      metadata: {
        storageId,
        uploadedByUserId: user._id,
        uploadedByOrganizationId: organization._id, //Important for deletion.
        filename,
        category: categoryName ?? null,
      } as EntryMetadata,
      contentHash: await contentHashFromArrayBuffer(bytes), //To ensure we don't add the same file with unchanged content again.
    });

    if (!created) {
      console.debug("File already exists in RAG", { entryId });
      await ctx.storage.delete(storageId);
    }

    await ctx.runMutation(internal.system.files.files.insertFileData, {
      storageId,
      entryId,
      organizationId: organization._id,
      uploadedByUserId: user._id,
      filename,
      mimeType,
      categoryId,
    });

    return {
      url: await ctx.storage.getUrl(storageId),
      entryId,
    };
  },
});

export const deleteRAGFile = action({
  args: {
    entryId: v.string(),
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
      internal.system.files.files.getFileByEntryId,
      {
        entryId: args.entryId,
      }
    );
    if (!file || file.organizationId !== organization._id) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "File not found",
      });
    }
    const namespace = await rag.getNamespace(ctx, {
      namespace: organization._id,
    });
    if (!namespace) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Invalid namespace",
      });
    }

    const entry = await rag.getEntry(ctx, {
      entryId: args.entryId as string & { _: "EntryId" },
    });
    if (!entry) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Entry not found",
      });
    }

    if (entry.metadata?.uploadedByOrganizationId !== organization._id) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "Not Authorized",
      });
    }

    // Delete from storage first
    try {
      await ctx.storage.delete(file.storageId);
    } catch (error) {
      console.error(`Failed to delete storage for file ${file._id}:`, error);
      // Continue with deletion even if storage deletion fails
    }

    // Delete from RAG
    await rag.deleteAsync(ctx, {
      entryId: args.entryId as EntryId,
    });

    // Finally, delete the file record from Convex database
    await ctx.runMutation(internal.system.files.files.deleteFileData, {
      storageId: file.storageId,
    });
  },
});

export const listRagFilesForOrganization = query({
  args: {
    externalOrganizationId: v.string(),
    categoryId: v.optional(v.id("categories")),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (
    ctx,
    args
  ): Promise<{
    page: PublicRagFile[];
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

    // Get category name if filtering by categoryId
    let categoryName: string | undefined = undefined;
    if (args.categoryId) {
      const category: {
        _id: Id<"categories">;
        organizationId: Id<"organizations">;
        name: string;
      } | null = await ctx.runQuery(
        internal.system.files.categories.getCategoryById,
        {
          categoryId: args.categoryId,
        }
      );
      if (category && category.organizationId === organization._id) {
        categoryName = category.name;
      }
    }

    const namespace = await rag.getNamespace(ctx, {
      namespace: organization._id,
    });
    if (!namespace) {
      return { page: [], isDone: true, continueCursor: "" };
    }

    const results = await rag.list(ctx, {
      namespaceId: namespace.namespaceId,
      paginationOpts: args.paginationOpts,
    });

    const files: PublicRagFile[] = await Promise.all(
      results.page.map((entry) => convertRAGEntryToPublicFile(ctx, entry))
    );

    const filteredFiles: PublicRagFile[] = categoryName
      ? files.filter((file) => file.category === categoryName)
      : files;

    return {
      page: filteredFiles,
      isDone: results.isDone,
      continueCursor: results.continueCursor,
    };
  },
});

export type EntryMetadata = {
  storageId: Id<"_storage">;
  uploadedByUserId: Id<"users">;
  uploadedByOrganizationId: Id<"organizations">;
  filename: string;
  category?: string;
};

export type PublicRagFile = {
  id: EntryId;
  name: string;
  type: string;
  size: string;
  status: "ready" | "processing" | "error";
  url: string | null;
  category?: string;
  metadata?: EntryMetadata;
};

async function convertRAGEntryToPublicFile(
  ctx: QueryCtx,
  entry: Entry
): Promise<PublicRagFile> {
  const metadata = entry.metadata as EntryMetadata | undefined;
  const storageId = metadata?.storageId;

  let fileSize = "unknown";

  if (storageId) {
    try {
      const storageMetadata = await ctx.db.system.get(storageId);
      if (storageMetadata) {
        fileSize = formatFileSize(storageMetadata.size);
      }
    } catch (error) {
      console.error("Failed to get storage metadata: ", error);
    }
  }

  const fileName = entry.key || "Unknown";
  // Extract file extension, defaulting to "txt" if no extension found

  const lastDotIndex = fileName.lastIndexOf(".");
  const extension =
    lastDotIndex > 0 && lastDotIndex < fileName.length - 1
      ? fileName.substring(lastDotIndex + 1).toLowerCase()
      : "txt";
  let status: "ready" | "processing" | "error" = "error";
  if (entry.status === "ready") {
    status = "ready";
  } else if (entry.status === "pending") {
    status = "processing";
  }

  const url = storageId ? await ctx.storage.getUrl(storageId) : null;

  return {
    id: entry.entryId,
    name: fileName,
    type: extension,
    size: fileSize,
    status,
    url,
    category: metadata?.category || undefined,
  };
}
