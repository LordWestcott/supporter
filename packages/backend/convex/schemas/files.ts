import { defineTable } from "convex/server";
import { v } from "convex/values";

export const files = defineTable({
  storageId: v.id("_storage"),
  entryId: v.optional(v.string()),
  organizationId: v.id("organizations"),
  uploadedByUserId: v.id("users"),
  filename: v.string(),
  mimeType: v.string(),
  category: v.optional(v.string()), //TODO: normalize categories.
})
  .index("byStorageId", ["storageId"])
  .index("byEntryId", ["entryId"])
  .index("byOrganizationIdAndCategory", ["organizationId", "category"]);
