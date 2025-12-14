import {
  internalMutation,
  query,
  action,
  internalQuery,
} from "../_generated/server.js";
import { v } from "convex/values";
import type { Doc } from "../_generated/dataModel.js";
import { api, internal } from "../_generated/api.js";
import { createClerkClient } from "@clerk/backend";

if (!process.env.CLERK_SECRET_KEY) {
  throw new Error("CLERK_SECRET_KEY is not set");
}

const clerkClient = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY || "",
});

//FROM CLERK TO CONVEX
export const upsertFromClerk = internalMutation({
  args: { data: v.any() }, // no runtime validation, trust Clerk
  async handler(ctx, { data }) {
    // Look up the user by external ID to get the foreign key reference

    const createdByUser = await ctx.runQuery(
      internal.clerk_driven.users.getUserByExternalId,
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
      internal.clerk_driven.organizations.getOrganizationByExternalId,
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
      internal.clerk_driven.organizations.getOrganizationByExternalId,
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
export const getOrganizationByIdQuery = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    return await ctx.db.get(organizationId);
  },
});

export const getOrganizationById = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    return await ctx.db.get(organizationId);
  },
});

export const getOrganizationByExternalId = internalQuery({
  args: { externalId: v.string() },
  handler: async (ctx, { externalId }) => {
    return await ctx.db
      .query("organizations")
      .withIndex("byExternalId", (q: any) => q.eq("externalId", externalId))
      .unique();
  },
});

// ACTIONS
export const validateOrganization = action({
  args: { organizationId: v.id("organizations") },
  handler: async (
    ctx,
    { organizationId }
  ): Promise<
    | { valid: false; reason: string }
    | { valid: true; organization: Doc<"organizations"> }
  > => {
    // Organization must be present in convex and clerk.
    const organization = await ctx.runQuery(
      api.clerk_driven.organizations.getOrganizationById,
      { organizationId }
    );

    if (!organization) {
      return { valid: false, reason: "Organization not found" };
    }
    try {
      await clerkClient.organizations.getOrganization({
        organizationId: organization.externalId,
      });

      return { valid: true, organization };
    } catch (error) {
      console.error("Error getting organization from Clerk", error);
      return { valid: false, reason: "Organization not found" };
    }
  },
});
