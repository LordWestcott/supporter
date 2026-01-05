import { ConvexError, v } from "convex/values";
import { internalMutation, internalQuery } from "../../_generated/server.js";
import {
  CONVEX_ERROR_CODES,
  WIDGET_CONTACT_SESSION_DURATION_MS,
  WIDGET_REFRESH_THRESHOLD_MS,
} from "@workspace/backend/constants.js";

export const getOne = internalQuery({
  args: {
    widgetContactSessionId: v.id("widgetContactSessions"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.widgetContactSessionId);
  },
});

export const refreshSession = internalMutation({
  args: {
    widgetContactSessionId: v.id("widgetContactSessions"),
  },
  handler: async (ctx, args) => {
    const widgetContactSession = await ctx.db.get(args.widgetContactSessionId);
    if (!widgetContactSession) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Widget contact session not found",
      });
    }

    const timeRemaining = widgetContactSession.expiresAt - Date.now();
    if (timeRemaining < WIDGET_REFRESH_THRESHOLD_MS) {
      const newExpiresAt = Date.now() + WIDGET_CONTACT_SESSION_DURATION_MS;
      await ctx.db.patch(widgetContactSession._id, {
        expiresAt: newExpiresAt,
      });
    }
  },
});
