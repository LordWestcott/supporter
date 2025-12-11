import { defineTable } from "convex/server";
import { v } from "convex/values";

export const testTable = defineTable({
  testField: v.string(),
});
