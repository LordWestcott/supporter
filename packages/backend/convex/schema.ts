import { defineSchema } from "convex/server";
import { users } from "./schemas/users.js";
import { paymentAttempts } from "./schemas/paymentAttempts.js";
import { organizations } from "./schemas/organizations.js";
import { organizationInvitations } from "./schemas/organizationInvitations.js";
import { organizationMemberships } from "./schemas/organizationMemberships.js";
import { testTable } from "./schemas/testTable.js";
import { widgetContactSessions } from "./schemas/widgetContactSessions.js";
import { widgetConversations } from "./schemas/widgetConversations.js";
import { files } from "./schemas/files.js";
import { categories } from "./schemas/categories.js";
import { widgetSettings } from "./schemas/widgetSettings.js";
import { subscriptions } from "./schemas/subscriptions.js";

export default defineSchema({
  // Clerk driven tables
  users,
  paymentAttempts,
  organizations,
  organizationInvitations,
  organizationMemberships,
  subscriptions,

  //Application driven tables
  widgetContactSessions,
  widgetConversations,
  files,
  categories,
  widgetSettings,

  // Test tables
  testTable,
});
