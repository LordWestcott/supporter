import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    testTable: defineTable({
        testField: v.string(),
    }),
});