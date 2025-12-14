import { internalMutation } from "../_generated/server.js";
import { v } from "convex/values";

//FROM CLERK TO CONVEX
export const upsertFromClerk = internalMutation({
  args: { data: v.any() }, // no runtime validation, trust Clerk
  async handler(ctx, { data }) {
    // Look up the user by external ID to get the foreign key reference
    const userId = data.public_user_data?.user_id
      ? await getUserByExternalId(ctx, data.public_user_data.user_id)
      : null;

    // Look up the organization by external ID to get the foreign key reference
    const organizationId = data.organization?.id
      ? await getOrganizationByExternalId(ctx, data.organization.id)
      : null;

    const membershipAttributes = {
      externalId: data.id,
      organizationExternalId: data.organization?.id ?? null,
      organizationId: organizationId?._id ?? null,
      externalUserId: data.public_user_data?.user_id ?? null,
      userId: userId?._id ?? null,
      role: data.role,
      roleName: data.role_name,
      permissions: data.permissions ?? [],
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    const membership = await membershipByExternalId(ctx, data.id);
    if (membership === null) {
      await ctx.db.insert("organizationMemberships", membershipAttributes);
    } else {
      await ctx.db.patch(membership._id, membershipAttributes);
    }
  },
});

export const deleteFromClerk = internalMutation({
  args: { clerkMembershipId: v.string() },
  async handler(ctx, { clerkMembershipId }) {
    const membership = await membershipByExternalId(ctx, clerkMembershipId);

    if (membership === null) {
      console.warn(
        `Can't delete membership, there is none for Clerk membership ID: ${clerkMembershipId}`
      );
      return;
    }
    await ctx.db.delete(membership._id);
  },
});

async function membershipByExternalId(ctx: { db: any }, externalId: string) {
  return await ctx.db
    .query("organizationMemberships")
    .withIndex("byExternalId", (q: any) => q.eq("externalId", externalId))
    .unique();
}

async function getUserByExternalId(ctx: { db: any }, externalId: string) {
  return await ctx.db
    .query("users")
    .withIndex("byExternalId", (q: any) => q.eq("externalId", externalId))
    .unique();
}

async function getOrganizationByExternalId(
  ctx: { db: any },
  externalId: string
) {
  return await ctx.db
    .query("organizations")
    .withIndex("byExternalId", (q: any) => q.eq("externalId", externalId))
    .unique();
}
