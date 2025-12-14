/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as clerk_driven_organizationInvitations from "../clerk_driven/organizationInvitations.js";
import type * as clerk_driven_organizationMemberships from "../clerk_driven/organizationMemberships.js";
import type * as clerk_driven_organizations from "../clerk_driven/organizations.js";
import type * as clerk_driven_paymentAttempts from "../clerk_driven/paymentAttempts.js";
import type * as clerk_driven_users from "../clerk_driven/users.js";
import type * as http from "../http.js";
import type * as public_contactSessions from "../public/contactSessions.js";
import type * as schemas_contactSessions from "../schemas/contactSessions.js";
import type * as schemas_organizationInvitations from "../schemas/organizationInvitations.js";
import type * as schemas_organizationMemberships from "../schemas/organizationMemberships.js";
import type * as schemas_organizations from "../schemas/organizations.js";
import type * as schemas_paymentAttempts from "../schemas/paymentAttempts.js";
import type * as schemas_testTable from "../schemas/testTable.js";
import type * as schemas_users from "../schemas/users.js";
import type * as tests from "../tests.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "clerk_driven/organizationInvitations": typeof clerk_driven_organizationInvitations;
  "clerk_driven/organizationMemberships": typeof clerk_driven_organizationMemberships;
  "clerk_driven/organizations": typeof clerk_driven_organizations;
  "clerk_driven/paymentAttempts": typeof clerk_driven_paymentAttempts;
  "clerk_driven/users": typeof clerk_driven_users;
  http: typeof http;
  "public/contactSessions": typeof public_contactSessions;
  "schemas/contactSessions": typeof schemas_contactSessions;
  "schemas/organizationInvitations": typeof schemas_organizationInvitations;
  "schemas/organizationMemberships": typeof schemas_organizationMemberships;
  "schemas/organizations": typeof schemas_organizations;
  "schemas/paymentAttempts": typeof schemas_paymentAttempts;
  "schemas/testTable": typeof schemas_testTable;
  "schemas/users": typeof schemas_users;
  tests: typeof tests;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
