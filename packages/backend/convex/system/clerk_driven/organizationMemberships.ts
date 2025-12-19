import { internal } from "../../_generated/api.js";
import { internalMutation, internalQuery } from "../../_generated/server.js";
import { v } from "convex/values";

//FROM CLERK TO CONVEX
export const upsertFromClerk = internalMutation({
  args: { data: v.any() }, // no runtime validation, trust Clerk
  async handler(ctx, { data }) {
    // Look up the user by external ID to get the foreign key reference
    const userId = data.public_user_data?.user_id
      ? await ctx.runQuery(internal.system.clerk_driven.users.getByExternalId, {
          externalId: data.public_user_data.user_id,
        })
      : null;

    // Look up the organization by external ID to get the foreign key reference
    const organizationId = data.organization?.id
      ? await ctx.runQuery(
          internal.system.clerk_driven.organizations.getByExternalId,
          { externalId: data.organization.id }
        )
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

    const membership = await ctx.runQuery(
      internal.system.clerk_driven.organizationMemberships
        .getMembershipByExternalId,
      { externalId: data.id }
    );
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
    const membership = await ctx.runQuery(
      internal.system.clerk_driven.organizationMemberships
        .getMembershipByExternalId,
      { externalId: clerkMembershipId }
    );

    if (membership === null) {
      console.warn(
        `Can't delete membership, there is none for Clerk membership ID: ${clerkMembershipId}`
      );
      return;
    }
    await ctx.db.delete(membership._id);
  },
});

export const getMembershipByExternalId = internalQuery({
  args: { externalId: v.string() },
  handler: async (ctx, { externalId }) => {
    return await ctx.db
      .query("organizationMemberships")
      .withIndex("byExternalId", (q: any) => q.eq("externalId", externalId))
      .unique();
  },
});

export const getMembershipByExternalOrganizationIdAndExternalUserId =
  internalQuery({
    args: { externalOrganizationId: v.string(), externalUserId: v.string() },
    handler: async (ctx, { externalOrganizationId, externalUserId }) => {
      return await ctx.db
        .query("organizationMemberships")
        .withIndex("byExternalOrganizationIdAndExternalUserId", (q: any) =>
          q
            .eq("organizationExternalId", externalOrganizationId)
            .eq("externalUserId", externalUserId)
        )
        .unique();
    },
  });
