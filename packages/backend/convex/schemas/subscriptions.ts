import { v } from "convex/values";
import { defineTable } from "convex/server";

export const subscriptions = defineTable({
  organizationId: v.id("organizations"),
  status: v.union(
    v.literal("ended"),
    v.literal("canceled"),
    v.literal("abandoned"),
    v.literal("past_due"),
    v.literal("active"),
    v.literal("incomplete")
  ),
}).index("byOrganizationId", ["organizationId"]);
