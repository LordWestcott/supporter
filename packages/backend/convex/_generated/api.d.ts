/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as http from "../http.js";
import type * as organizationInvitations from "../organizationInvitations.js";
import type * as organizationMemberships from "../organizationMemberships.js";
import type * as organizations from "../organizations.js";
import type * as paymentAttempts from "../paymentAttempts.js";
import type * as schemas_organizationInvitations from "../schemas/organizationInvitations.js";
import type * as schemas_organizationMemberships from "../schemas/organizationMemberships.js";
import type * as schemas_organizations from "../schemas/organizations.js";
import type * as schemas_paymentAttempts from "../schemas/paymentAttempts.js";
import type * as schemas_testTable from "../schemas/testTable.js";
import type * as schemas_users from "../schemas/users.js";
import type * as tests from "../tests.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  http: typeof http;
  organizationInvitations: typeof organizationInvitations;
  organizationMemberships: typeof organizationMemberships;
  organizations: typeof organizations;
  paymentAttempts: typeof paymentAttempts;
  "schemas/organizationInvitations": typeof schemas_organizationInvitations;
  "schemas/organizationMemberships": typeof schemas_organizationMemberships;
  "schemas/organizations": typeof schemas_organizations;
  "schemas/paymentAttempts": typeof schemas_paymentAttempts;
  "schemas/testTable": typeof schemas_testTable;
  "schemas/users": typeof schemas_users;
  tests: typeof tests;
  users: typeof users;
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
