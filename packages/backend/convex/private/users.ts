import { internal } from "../_generated/api.js";
import {
  ActionCtx,
  internalQuery,
  MutationCtx,
  QueryCtx,
} from "../_generated/server.js";
import { Doc } from "../_generated/dataModel.js";
import { ConvexError } from "convex/values";
import { CONVEX_ERROR_CODES } from "@workspace/backend/constants.js";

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

export const userExistsInOrganization = async (
  ctx: QueryCtx | MutationCtx | ActionCtx,
  externalOrganizationId: string
) => {
  //User must exist in convex.
  const user = await ctx.runQuery(internal.private.users.getCurrent);
  if (!user) {
    throw new ConvexError({
      code: CONVEX_ERROR_CODES.UNAUTHORIZED,
      message: "Invalid session",
    });
  }

  //Organization must exist in convex.
  const organization = await ctx.runQuery(
    internal.system.clerk_driven.organizations.getByExternalId,
    { externalId: externalOrganizationId }
  );
  if (!organization) {
    throw new ConvexError({
      code: CONVEX_ERROR_CODES.UNAUTHORIZED,
      message: "Invalid session",
    });
  }

  //User must be a member of the organization in convex.
  const membership = await ctx.runQuery(
    internal.system.clerk_driven.organizationMemberships
      .getMembershipByExternalOrganizationIdAndExternalUserId,
    {
      externalOrganizationId,
      externalUserId: user.externalId,
    }
  );
  if (!membership) {
    throw new ConvexError({
      code: CONVEX_ERROR_CODES.UNAUTHORIZED,
      message: "Invalid session",
    });
  }

  return { user, organization, membership };
};
