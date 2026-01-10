import { mutation, query } from "@workspace/backend/_generated/server.js";
import { ConvexError, v } from "convex/values";
import { Doc } from "@workspace/backend/_generated/dataModel.js";
import { userExistsInOrganization } from "../users.js";
import { CONVEX_ERROR_CODES } from "@workspace/backend/constants.js";
import { internal } from "@workspace/backend/_generated/api.js";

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
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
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

    const existingWidgetSettings = await ctx.db
      .query("widgetSettings")
      .withIndex("by_organization_id", (q) =>
        q.eq("organizationId", organization._id)
      )
      .unique();

    if (existingWidgetSettings) {
      await ctx.db.patch(existingWidgetSettings._id, args.updateData);
      const updated = await ctx.db.get(existingWidgetSettings._id);
      if (!updated) {
        throw new ConvexError({
          code: CONVEX_ERROR_CODES.NOT_FOUND,
          message: "Widget settings not found after update",
        });
      }
      return updated;
    } else {
      const insertedId = await ctx.db.insert("widgetSettings", {
        organizationId: organization._id,
        greetMessage: args.updateData.greetMessage ?? "",
        defaultSuggestions: args.updateData.defaultSuggestions ?? [],
      });
      const inserted = await ctx.db.get(insertedId);
      if (!inserted) {
        throw new ConvexError({
          code: CONVEX_ERROR_CODES.NOT_FOUND,
          message: "Widget settings not found after insert",
        });
      }
      return inserted;
    }
  },
});
