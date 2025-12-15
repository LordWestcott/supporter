import { v } from "convex/values";
import { internalQuery } from "../../_generated/server.js";

export const getOne = internalQuery({
  args: {
    widgetContactSessionId: v.id("widgetContactSessions"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.widgetContactSessionId);
  },
});
