import { defineTable } from "convex/server";
import { v } from "convex/values";

export const categories = defineTable({
  organizationId: v.id("organizations"),
  name: v.string(),
})
  .index("byOrganizationId", ["organizationId"])
  .index("byOrganizationIdAndName", ["organizationId", "name"]);

