import { internal } from "../_generated/api.js";
import { query } from "../_generated/server.js";
import { Id } from "../_generated/dataModel.js";

export type CurrentUser = {
  _id: Id<"users">;
  name: string;
};

//TODO: Figure out if this should be internal.
//FIXME: 100% we should not be returning the whole user object here.
export const getCurrent = query({
  args: {},
  handler: async (ctx): Promise<CurrentUser | null> => {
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

    return {
      _id: user._id,
      name: user.name,
    };
  },
});
