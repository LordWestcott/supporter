import { defineSchema } from "convex/server";
import { users } from "./schemas/users.js";
import { paymentAttempts } from "./schemas/paymentAttempts.js";
import { organizations } from "./schemas/organizations.js";
import { organizationInvitations } from "./schemas/organizationInvitations.js";
import { organizationMemberships } from "./schemas/organizationMemberships.js";
import { testTable } from "./schemas/testTable.js";
import { contactSessions } from "./schemas/contactSessions.js";

export default defineSchema({
  // Clerk driven tables
  users,
  paymentAttempts,
  organizations,
  organizationInvitations,
  organizationMemberships,

  //Application driven tables
  contactSessions,

  // Test tables
  testTable,
});
