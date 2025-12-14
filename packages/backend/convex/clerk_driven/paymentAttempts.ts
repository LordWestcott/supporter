import { internal } from "../_generated/api.js";
import { internalMutation, internalQuery } from "../_generated/server.js";
import { v } from "convex/values";

export const upsertFromClerk = internalMutation({
  args: { data: v.any() }, // no runtime validation, trust Clerk
  async handler(ctx, { data }) {
    // Extract userId from nested payer object for indexing
    const userId = data.payer?.user_id ?? null;

    const paymentAttemptAttributes = {
      id: data.id,
      payment_id: data.payment_id,
      userId: userId,
      status: data.status,
      billing_date: data.billing_date,
      created_at: data.created_at,
      updated_at: data.updated_at,
      paid_at: data.paid_at ?? null,
      failed_at: data.failed_at ?? null,
      failed_reason: data.failed_reason ?? null,
      charge_type: data.charge_type,
      gateway_external_id: data.gateway_external_id,
      instance_id: data.instance_id,
      statement_id: data.statement_id,
      payee: data.payee,
      payer: data.payer,
      payment_source: data.payment_source,
      subscription_items: data.subscription_items,
      totals: data.totals,
    };

    const existingAttempt = await ctx.runQuery(
      internal.clerk_driven.paymentAttempts.getPaymentAttemptById,
      { id: data.id }
    );

    if (existingAttempt === null) {
      await ctx.db.insert("paymentAttempts", paymentAttemptAttributes);
    } else {
      await ctx.db.patch(existingAttempt._id, paymentAttemptAttributes);
    }
  },
});

export const getPaymentAttemptById = internalQuery({
  args: { id: v.string() },
  handler: async (ctx, { id }) => {
    return await ctx.db
      .query("paymentAttempts")
      .filter((q) => q.eq(q.field("id"), id))
      .first();
  },
});
