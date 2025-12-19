import { internal } from "../_generated/api.js";
import { internalQuery } from "../_generated/server.js";
import { Doc } from "../_generated/dataModel.js";

export const getCurrent = internalQuery({
  args: {},
  handler: async (ctx): Promise<Doc<"users"> | null> => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) {
      return null;
    }
    const user = await ctx.runQuery(
      internal.system.clerk_driven.users.getByExternalId,
      {
        externalId: identity.subject,
      }
    );
    if (!user) {
      return null;
    }

    return user;
  },
});
