import { defineTable } from "convex/server";
import { v } from "convex/values";

export const widgetSettings = defineTable({
  organizationId: v.id("organizations"),
  greetMessage: v.string(),
  defaultSuggestions: v.array(v.string()),
}).index("by_organization_id", ["organizationId"]);
