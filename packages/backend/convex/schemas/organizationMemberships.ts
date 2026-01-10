import { defineTable } from "convex/server";
import { v } from "convex/values";

export const organizationMemberships = defineTable({
  // This is the Clerk organization membership ID
  externalId: v.string(),
  // Clerk organization ID
  organizationExternalId: v.union(v.string(), v.null()),
  // Foreign key reference to the organizations table
  organizationId: v.union(v.id("organizations"), v.null()),
  // Clerk user ID of the member
  externalUserId: v.union(v.string(), v.null()),
  // Foreign key reference to the users table
  userId: v.union(v.id("users"), v.null()),
  role: v.string(),
  roleName: v.string(),
  permissions: v.array(v.string()),
  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index("byExternalId", ["externalId"])
  .index("byOrganizationExternalId", ["organizationExternalId"])
  .index("byExternalUserId", ["externalUserId"])
  .index("byExternalOrganizationIdAndExternalUserId", [
    "organizationExternalId",
    "externalUserId",
  ]);
