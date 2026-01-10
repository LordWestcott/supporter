import {
  internalMutation,
  query,
  internalQuery,
} from "../../_generated/server.js";
import { v } from "convex/values";
import { internal } from "../../_generated/api.js";
import { Doc, Id } from "../../_generated/dataModel.js";

//FROM CLERK TO CONVEX
export const upsertFromClerk = internalMutation({
  args: { data: v.any() }, // no runtime validation, trust Clerk
  async handler(ctx, { data }) {
    // Look up the user by external ID to get the foreign key reference

    const createdByUser = await ctx.runQuery(
      internal.system.clerk_driven.users.getByExternalId,
      { externalId: data.created_by ?? null }
    );

    const organizationAttributes = {
      externalId: data.id,
      name: data.name,
      slug: data.slug,
      imageUrl: data.image_url ?? null,
      maxAllowedMemberships: data.max_allowed_memberships ?? null,
      membersCount: data.members_count ?? 0,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      createdByExternalUserId: data.created_by ?? null,
      createdByUserId: createdByUser?._id ?? null,
      instanceId: data.instance_id ?? null,
    };

    const organization = await ctx.runQuery(
      internal.system.clerk_driven.organizations.getByExternalId,
      { externalId: data.id }
    );
    if (organization === null) {
      await ctx.db.insert("organizations", organizationAttributes);
    } else {
      await ctx.db.patch(organization._id, organizationAttributes);
    }
  },
});

export const deleteFromClerk = internalMutation({
  args: { clerkOrganizationId: v.string() },
  async handler(ctx, { clerkOrganizationId }) {
    // Look up by external ID (Clerk organization ID)

    const organization = await ctx.runQuery(
      internal.system.clerk_driven.organizations.getByExternalId,
      { externalId: clerkOrganizationId }
    );

    if (organization === null) {
      // Organization doesn't exist - this is fine for idempotent deletes
      // It may have already been deleted or never created
      console.log(
        `Organization with Clerk ID ${clerkOrganizationId} not found - may have already been deleted`
      );
      return;
    }

    // Delete all related invitations (using organizationId which stores the Clerk org ID)
    const invitations = await ctx.db
      .query("organizationInvitations")
      .withIndex("byOrganizationId", (q: any) =>
        q.eq("organizationId", clerkOrganizationId)
      )
      .collect();
    for (const invitation of invitations) {
      await ctx.db.delete(invitation._id);
    }

    // Delete all related memberships (using organizationExternalId which stores the Clerk org ID)
    const memberships = await ctx.db
      .query("organizationMemberships")
      .withIndex("byOrganizationExternalId", (q: any) =>
        q.eq("organizationExternalId", clerkOrganizationId)
      )
      .collect();
    for (const membership of memberships) {
      await ctx.db.delete(membership._id);
    }

    // Finally, delete the organization itself
    await ctx.db.delete(organization._id);
  },
});

// QUERIES
export const getOne = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    return await ctx.db.get(organizationId);
  },
});

export const getIDByExternalID = query({
  args: { externalId: v.string() },
  handler: async (ctx, { externalId }): Promise<Id<"organizations"> | null> => {
    const organization: Doc<"organizations"> | null = await ctx.runQuery(
      internal.system.clerk_driven.organizations.getByExternalId,
      { externalId }
    );
    return organization?._id ?? null;
  },
});

export const getByExternalId = internalQuery({
  args: { externalId: v.string() },
  handler: async (ctx, { externalId }) => {
    return await ctx.db
      .query("organizations")
      .withIndex("byExternalId", (q: any) => q.eq("externalId", externalId))
      .unique();
  },
});
