import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    users: defineTable({
        name: v.string(),
        // this the Clerk ID, stored in the subject JWT field
        externalId: v.string(),
      }).index("byExternalId", ["externalId"]),
      paymentAttempts: defineTable({
        // Clerk payment attempt ID
        id: v.string(),
        // Payment ID
        payment_id: v.string(),
        // User ID extracted from payer.user_id for indexing
        userId: v.union(v.string(), v.null()),
        // Status of the payment attempt
        status: v.string(),
        // Timestamps
        billing_date: v.number(),
        created_at: v.number(),
        updated_at: v.number(),
        paid_at: v.union(v.number(), v.null()),
        failed_at: v.union(v.number(), v.null()),
        failed_reason: v.union(v.string(), v.null()),
        // Charge type
        charge_type: v.string(),
        // Gateway information
        gateway_external_id: v.string(),
        instance_id: v.string(),
        statement_id: v.string(),
        // Nested objects stored as any for flexibility
        payee: v.any(),
        payer: v.any(),
        payment_source: v.any(),
        subscription_items: v.any(),
        totals: v.any(),
      })
        .index("byUserId", ["userId"])
        .index("byPaymentId", ["payment_id"]),
    testTable: defineTable({
        testField: v.string(),
    }),
});