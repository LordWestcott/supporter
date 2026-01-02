import { mutation, query } from "@workspace/backend/_generated/server.js";
import { ConvexError, v } from "convex/values";
import { Doc } from "@workspace/backend/_generated/dataModel.js";
import { userExistsInOrganization } from "../users.js";

export const getOne = query({
  args: {
    externalOrganizationId: v.string(),
  },
  handler: async (ctx, args): Promise<Doc<"widgetSettings"> | null> => {
    const { user, organization, membership } = await userExistsInOrganization(
      ctx,
      args.externalOrganizationId
    );
    if (!user || !organization || !membership) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "User does not exist in organization",
      });
    }

    const widgetSettings = await ctx.db
      .query("widgetSettings")
      .withIndex("by_organization_id", (q) =>
        q.eq("organizationId", organization._id)
      )
      .unique();

    return widgetSettings;
  },
});

export const upsert = mutation({
  args: {
    externalOrganizationId: v.string(),
    updateData: v.object({
      greetMessage: v.optional(v.string()),
      defaultSuggestions: v.optional(v.array(v.string())),
    }),
  },
  handler: async (ctx, args): Promise<Doc<"widgetSettings">> => {
    const { user, organization, membership } = await userExistsInOrganization(
      ctx,
      args.externalOrganizationId
    );
    if (!user || !organization || !membership) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "User does not exist in organization",
      });
    }

    const existingWidgetSettings = await ctx.db
      .query("widgetSettings")
      .withIndex("by_organization_id", (q) =>
        q.eq("organizationId", organization._id)
      )
      .unique();

    if (existingWidgetSettings) {
      await ctx.db.patch(existingWidgetSettings._id, args.updateData);
    } else {
      await ctx.db.insert("widgetSettings", {
        organizationId: organization._id,
        greetMessage: args.updateData.greetMessage ?? "",
        defaultSuggestions: args.updateData.defaultSuggestions ?? [],
      });
    }
  },
});
