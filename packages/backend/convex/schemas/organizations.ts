import { defineTable } from "convex/server";
import { v } from "convex/values";

export const organizations = defineTable({
  // This is the Clerk organization ID
  externalId: v.string(),
  name: v.string(),
  slug: v.string(),
  imageUrl: v.union(v.string(), v.null()),
  maxAllowedMemberships: v.union(v.number(), v.null()),
  membersCount: v.number(),
  createdAt: v.number(),
  updatedAt: v.number(),
  // Clerk user ID of the user who created the organization
  createdByExternalUserId: v.union(v.string(), v.null()),
  // Foreign key reference to the users table
  createdByUserId: v.union(v.id("users"), v.null()),
  instanceId: v.union(v.string(), v.null()),
})
  .index("byExternalId", ["externalId"])
  .index("byCreatedByExternalUserId", ["createdByExternalUserId"]);
