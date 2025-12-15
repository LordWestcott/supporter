import { v } from "convex/values";
import { action } from "../_generated/server.js";
import { Doc } from "../_generated/dataModel.js";
import { api } from "../_generated/api.js";
import { createClerkClient } from "@clerk/backend";

if (!process.env.CLERK_SECRET_KEY) {
  throw new Error("CLERK_SECRET_KEY is not set");
}

const clerkClient = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY || "",
});

export const validateOne = action({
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
      api.system.clerk_driven.organizations.getOne,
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
