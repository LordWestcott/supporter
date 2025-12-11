import { defineTable } from "convex/server";
import { v } from "convex/values";

export const organizationInvitations = defineTable({
  // This is the Clerk organization invitation ID
  externalId: v.string(),
  organizationId: v.string(),
  emailAddress: v.string(),
  status: v.string(),
  role: v.string(),
  roleName: v.string(),
  // Clerk user ID of the user who accepted the invitation
  externalUserId: v.union(v.string(), v.null()),
  // Foreign key reference to the users table
  userId: v.union(v.id("users"), v.null()),
  expiresAt: v.number(),
  createdAt: v.number(),
  updatedAt: v.number(),
  url: v.union(v.string(), v.null()),
})
  .index("byExternalId", ["externalId"])
  .index("byOrganizationId", ["organizationId"])
  .index("byExternalUserId", ["externalUserId"]);
