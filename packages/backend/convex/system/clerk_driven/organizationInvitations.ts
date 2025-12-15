import { internal } from "../../_generated/api.js";
import { internalMutation, internalQuery } from "../../_generated/server.js";
import { v } from "convex/values";

//FROM CLERK TO CONVEX
export const upsertFromClerk = internalMutation({
  args: { data: v.any() }, // no runtime validation, trust Clerk
  async handler(ctx, { data }) {
    // Look up the user by external ID to get the foreign key reference
    const userId = data.user_id
      ? await ctx.runQuery(internal.system.clerk_driven.users.getByExternalId, {
          externalId: data.user_id,
        })
      : null;

    const invitationAttributes = {
      externalId: data.id,
      organizationId: data.organization_id,
      emailAddress: data.email_address,
      status: data.status,
      role: data.role,
      roleName: data.role_name,
      externalUserId: data.user_id ?? null,
      userId: userId?._id ?? null,
      expiresAt: data.expires_at,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      url: data.url ?? null,
    };

    const invitation = await ctx.runQuery(
      internal.system.clerk_driven.organizationInvitations
        .getInvitationByExternalId,
      { externalId: data.id }
    );
    if (invitation === null) {
      await ctx.db.insert("organizationInvitations", invitationAttributes);
    } else {
      await ctx.db.patch(invitation._id, invitationAttributes);
    }
  },
});

export const deleteFromClerk = internalMutation({
  args: { clerkInvitationId: v.string() },
  async handler(ctx, { clerkInvitationId }) {
    const invitation = await ctx.runQuery(
      internal.system.clerk_driven.organizationInvitations
        .getInvitationByExternalId,
      { externalId: clerkInvitationId }
    );

    if (invitation === null) {
      console.warn(
        `Can't delete invitation, there is none for Clerk invitation ID: ${clerkInvitationId}`
      );
      return;
    }
    await ctx.db.delete(invitation._id);
  },
});

export const getInvitationByExternalId = internalQuery({
  args: { externalId: v.string() },
  handler: async (ctx, { externalId }) => {
    return await ctx.db
      .query("organizationInvitations")
      .withIndex("byExternalId", (q: any) => q.eq("externalId", externalId))
      .unique();
  },
});
