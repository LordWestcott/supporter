import { ConvexError, v } from "convex/values";
import { query } from "../_generated/server.js";
import { Doc } from "../_generated/dataModel.js";
import { userExistsInOrganization } from "./users.js";
import { CONVEX_ERROR_CODES } from "../constants.js";
import { paginationOptsValidator, PaginationResult } from "convex/server";

export const getMany = query({
  args: {
    externalOrganizationId: v.string(),
    paginationOpts: paginationOptsValidator,
    statuses: v.optional(
      v.array(
        v.union(
          v.literal("open"),
          v.literal("closed"),
          v.literal("in_progress"),
          v.literal("on_hold"),
          v.literal("blocked"),
          v.literal("duplicate"),
          v.literal("wont_fix")
        )
      )
    ),
    types: v.optional(
      v.array(
        v.union(
          v.literal("bug"),
          v.literal("feature"),
          v.literal("task"),
          v.literal("docs"),
          v.literal("ops"),
          v.literal("security"),
          v.literal("perf"),
          v.literal("ux")
        )
      )
    ),
    timeRange: v.optional(
      v.union(
        v.literal("all"),
        v.literal("7d"),
        v.literal("30d"),
        v.literal("90d"),
        v.literal("1y")
      )
    ),
  },
  handler: async (ctx, args): Promise<PaginationResult<Doc<"issues">>> => {
    const { user, organization, membership } = await userExistsInOrganization(
      ctx,
      args.externalOrganizationId
    );
    if (!user || !organization || !membership) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "User does not exist in organization",
      });
    }

    // If filtering by status, use the status index
    if (args.statuses && args.statuses.length > 0) {
      // For multiple statuses, we need to query each and combine
      // Since Convex doesn't support OR queries directly, we'll collect all and filter
      const allIssues: Doc<"issues">[] = [];
      for (const status of args.statuses) {
        const statusIssues = await ctx.db
          .query("issues")
          .withIndex("byStatusAndOrganizationId", (q) =>
            q.eq("status", status).eq("organizationId", organization._id)
          )
          .collect();
        allIssues.push(...statusIssues);
      }

      // Remove duplicates (in case of overlapping results)
      const uniqueIssues = Array.from(
        new Map(allIssues.map((issue) => [issue._id, issue])).values()
      );

      // Apply type filter if provided
      let filtered = uniqueIssues;
      if (args.types && args.types.length > 0) {
        filtered = filtered.filter((issue) => args.types!.includes(issue.type));
      }

      // Apply time range filter if provided
      if (args.timeRange && args.timeRange !== "all") {
        const now = Date.now();
        const ranges: Record<
          Exclude<typeof args.timeRange, "all" | undefined>,
          number
        > = {
          "7d": 7 * 24 * 60 * 60 * 1000,
          "30d": 30 * 24 * 60 * 60 * 1000,
          "90d": 90 * 24 * 60 * 60 * 1000,
          "1y": 365 * 24 * 60 * 60 * 1000,
        };
        const timeRange = args.timeRange;
        const minTime = now - ranges[timeRange];
        filtered = filtered.filter((issue) => issue._creationTime >= minTime);
      }

      // Sort by creation time descending
      filtered.sort((a, b) => b._creationTime - a._creationTime);

      // Manual pagination
      const cursor = args.paginationOpts.cursor
        ? Number.parseInt(args.paginationOpts.cursor, 10)
        : 0;
      const endIndex = cursor + args.paginationOpts.numItems;
      const page = filtered.slice(cursor, endIndex);
      const isDone = endIndex >= filtered.length;

      const result: PaginationResult<Doc<"issues">> = {
        page,
        isDone,
        continueCursor: isDone ? "" : endIndex.toString(),
      };
      return result;
    }

    // If filtering by type only (no status filter), use type index
    if (args.types && args.types.length > 0) {
      const allIssues: Doc<"issues">[] = [];
      for (const type of args.types) {
        const typeIssues = await ctx.db
          .query("issues")
          .withIndex("byTypeAndOrganizationId", (q) =>
            q.eq("type", type).eq("organizationId", organization._id)
          )
          .collect();
        allIssues.push(...typeIssues);
      }

      // Remove duplicates
      const uniqueIssues = Array.from(
        new Map(allIssues.map((issue) => [issue._id, issue])).values()
      );

      // Apply time range filter if provided
      let filtered = uniqueIssues;
      if (args.timeRange && args.timeRange !== "all") {
        const now = Date.now();
        const ranges: Record<
          Exclude<typeof args.timeRange, "all" | undefined>,
          number
        > = {
          "7d": 7 * 24 * 60 * 60 * 1000,
          "30d": 30 * 24 * 60 * 60 * 1000,
          "90d": 90 * 24 * 60 * 60 * 1000,
          "1y": 365 * 24 * 60 * 60 * 1000,
        };
        const timeRange = args.timeRange;
        const minTime = now - ranges[timeRange];
        filtered = filtered.filter((issue) => issue._creationTime >= minTime);
      }

      // Sort by creation time descending
      filtered.sort((a, b) => b._creationTime - a._creationTime);

      // Manual pagination
      const cursor = args.paginationOpts.cursor
        ? Number.parseInt(args.paginationOpts.cursor, 10)
        : 0;
      const endIndex = cursor + args.paginationOpts.numItems;
      const page = filtered.slice(cursor, endIndex);
      const isDone = endIndex >= filtered.length;

      const result: PaginationResult<Doc<"issues">> = {
        page,
        isDone,
        continueCursor: isDone ? "" : endIndex.toString(),
      };
      return result;
    }

    // Default: no filters or only time range filter
    let issues = await ctx.db
      .query("issues")
      .withIndex("byOrganizationId", (q) =>
        q.eq("organizationId", organization._id)
      )
      .order("desc")
      .collect();

    // Apply time range filter if provided
    if (args.timeRange && args.timeRange !== "all") {
      const now = Date.now();
      const ranges: Record<
        Exclude<typeof args.timeRange, "all" | undefined>,
        number
      > = {
        "7d": 7 * 24 * 60 * 60 * 1000,
        "30d": 30 * 24 * 60 * 60 * 1000,
        "90d": 90 * 24 * 60 * 60 * 1000,
        "1y": 365 * 24 * 60 * 60 * 1000,
      };
      const minTime = now - ranges[args.timeRange];
      issues = issues.filter((issue) => issue._creationTime >= minTime);
    }

    // Manual pagination for filtered results
    if (args.timeRange && args.timeRange !== "all") {
      const cursor = args.paginationOpts.cursor
        ? Number.parseInt(args.paginationOpts.cursor, 10)
        : 0;
      const endIndex = cursor + args.paginationOpts.numItems;
      const page = issues.slice(cursor, endIndex);
      const isDone = endIndex >= issues.length;

      const result: PaginationResult<Doc<"issues">> = {
        page,
        isDone,
        continueCursor: isDone ? "" : endIndex.toString(),
      };
      return result;
    }

    // No filters: use standard pagination
    return await ctx.db
      .query("issues")
      .withIndex("byOrganizationId", (q) =>
        q.eq("organizationId", organization._id)
      )
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

export const searchByTitle = query({
  args: {
    externalOrganizationId: v.string(),
    title: v.string(),
  },
  handler: async (ctx, args): Promise<Doc<"issues">[]> => {
    const { user, organization, membership } = await userExistsInOrganization(
      ctx,
      args.externalOrganizationId
    );
    if (!user || !organization || !membership) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.UNAUTHORIZED,
        message: "User does not exist in organization",
      });
    }

    const allIssues = await ctx.db
      .query("issues")
      .withIndex("byOrganizationId", (q) =>
        q.eq("organizationId", organization._id)
      )
      .collect();

    const issues = allIssues.filter((issue) =>
      issue.title.toLowerCase().includes(args.title.toLowerCase())
    );

    return [...issues];
  },
});
