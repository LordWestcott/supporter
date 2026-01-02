import { query } from "@workspace/backend/_generated/server.js";
import { v } from "convex/values";

export const getByOrganizationId = query({
  args: {
    organizationId: v.id("organizations"),
  },
  handler: async (ctx, args) => {
    const widgetSettings = await ctx.db
      .query("widgetSettings")
      .withIndex(
        "by_organization_id",
        (
          q //TODO: implement project scope, so organizations can have multiple widgets.
        ) => q.eq("organizationId", args.organizationId)
      )
      .unique();

    return widgetSettings;
  },
});
