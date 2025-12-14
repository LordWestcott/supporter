import { internalMutation } from "../_generated/server.js";
import { v } from "convex/values";

//FROM CLERK TO CONVEX
export const upsertFromClerk = internalMutation({
  args: { data: v.any() }, // no runtime validation, trust Clerk
  async handler(ctx, { data }) {
    // Look up the user by external ID to get the foreign key reference
    const userId = data.user_id
      ? await getUserByExternalId(ctx, data.user_id)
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

    const invitation = await invitationByExternalId(ctx, data.id);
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
    const invitation = await invitationByExternalId(ctx, clerkInvitationId);

    if (invitation === null) {
      console.warn(
        `Can't delete invitation, there is none for Clerk invitation ID: ${clerkInvitationId}`
      );
      return;
    }
    await ctx.db.delete(invitation._id);
  },
});

async function invitationByExternalId(ctx: { db: any }, externalId: string) {
  return await ctx.db
    .query("organizationInvitations")
    .withIndex("byExternalId", (q: any) => q.eq("externalId", externalId))
    .unique();
}

async function getUserByExternalId(ctx: { db: any }, externalId: string) {
  return await ctx.db
    .query("users")
    .withIndex("byExternalId", (q: any) => q.eq("externalId", externalId))
    .unique();
}
