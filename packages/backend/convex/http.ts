// http.ts is a reserved file in convex.
// It is used to define the HTTP routes for the backend.

import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server.js";
import { internal } from "./_generated/api.js";
import { createClerkClient, type WebhookEvent } from "@clerk/backend";
import { Webhook } from "svix";

const http = httpRouter();

if (!process.env.CLERK_SECRET_KEY) {
  throw new Error("CLERK_SECRET_KEY is not set");
}

const clerkClient = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY,
});

http.route({
  path: "/clerk-users-webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const event = await validateRequest(request);
    if (!event) {
      return new Response("Error occured", { status: 400 });
    }
    switch (event.type) {
      case "user.created": // intentional fallthrough
      case "user.updated":
        await ctx.runMutation(
          internal.system.clerk_driven.users.upsertFromClerk,
          {
            data: event.data,
          }
        );
        break;

      case "user.deleted": {
        const clerkUserId = event.data.id!;
        if (!clerkUserId) {
          console.error("user.deleted webhook missing user ID", event.data);
          return new Response("Missing user ID", { status: 400 });
        }
        await ctx.runMutation(
          internal.system.clerk_driven.users.deleteFromClerk,
          {
            clerkUserId,
          }
        );
        break;
      }

      case "paymentAttempt.updated":
        await ctx.runMutation(
          internal.system.clerk_driven.paymentAttempts.upsertFromClerk,
          {
            data: event.data,
          }
        );
        break;

      case "organization.created": // intentional fallthrough
      case "organization.updated":
        await ctx.runMutation(
          internal.system.clerk_driven.organizations.upsertFromClerk,
          {
            data: event.data,
          }
        );
        break;

      case "organization.deleted": {
        const clerkOrganizationId = event.data.id!;
        if (!clerkOrganizationId) {
          console.error(
            "organization.deleted webhook missing organization ID",
            event.data
          );
          return new Response("Missing organization ID", { status: 400 });
        }
        await ctx.runMutation(
          internal.system.clerk_driven.organizations.deleteFromClerk,
          {
            clerkOrganizationId,
          }
        );
        break;
      }

      case "organizationInvitation.created": // intentional fallthrough
      case "organizationInvitation.accepted": // intentional fallthrough
      case "organizationInvitation.revoked":
        await ctx.runMutation(
          internal.system.clerk_driven.organizationInvitations.upsertFromClerk,
          {
            data: event.data,
          }
        );
        break;

      case "organizationMembership.created": // intentional fallthrough
      case "organizationMembership.updated":
        await ctx.runMutation(
          internal.system.clerk_driven.organizationMemberships.upsertFromClerk,
          {
            data: event.data,
          }
        );
        break;

      case "organizationMembership.deleted": {
        const clerkMembershipId = event.data.id!;
        await ctx.runMutation(
          internal.system.clerk_driven.organizationMemberships.deleteFromClerk,
          {
            clerkMembershipId,
          }
        );
        break;
      }

      case "subscription.updated": {
        const subscriptions = event.data as {
          status:
            | "ended"
            | "canceled"
            | "abandoned"
            | "past_due"
            | "active"
            | "incomplete";
          payer?: {
            // We only allow organization subscriptions on clerk so we know this will always be present.
            organization_id: string;
          };
        };
        const organizationExternalId = subscriptions.payer?.organization_id;
        if (!organizationExternalId) {
          return new Response("Missing organization ID", { status: 400 });
        }

        const newMaxAllowedMemberships =
          subscriptions.status === "active" ? 5 : 1;

        await clerkClient.organizations.updateOrganization(
          organizationExternalId,
          {
            maxAllowedMemberships: newMaxAllowedMemberships,
          }
        );

        const organization = await ctx.runQuery(
          internal.system.clerk_driven.organizations.getByExternalId,
          { externalId: organizationExternalId }
        );
        if (!organization) {
          return new Response("Organization not found", { status: 400 });
        }
        await ctx.runMutation(
          internal.system.clerk_driven.subscriptions.upsert,
          {
            organizationId: organization._id,
            status: subscriptions.status,
          }
        );
        break;
      }

      default: {
        console.log("Ignored unknown Clerk webhook event", event.type);
        return new Response("Ignored unknown Clerk webhook event", {
          status: 400,
        });
      }
    }

    return new Response(null, { status: 200 });
  }),
});

async function validateRequest(req: Request): Promise<WebhookEvent | null> {
  const payloadString = await req.text();
  const svixHeaders = {
    "svix-id": req.headers.get("svix-id")!,
    "svix-timestamp": req.headers.get("svix-timestamp")!,
    "svix-signature": req.headers.get("svix-signature")!,
  };
  const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET!);
  try {
    return wh.verify(payloadString, svixHeaders) as WebhookEvent;
  } catch (error) {
    console.error("Error verifying webhook event", error);
    return null;
  }
}

export default http;
