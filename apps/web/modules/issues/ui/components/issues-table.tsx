"use client";

import { useState, useMemo } from "react";
import { useOrganization } from "@clerk/nextjs";
import { api } from "@workspace/backend/_generated/api";
import { Doc } from "@workspace/backend/_generated/dataModel";
import { usePaginatedQuery, useQuery } from "convex/react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";
import { useInfiniteScroll } from "@workspace/ui/hooks/use-infinite-scroll";
import { InfiniteScrollTrigger } from "@workspace/ui/components/infinite-scroll-trigger";
import {
  MoreHorizontalIcon,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  SearchIcon,
  XIcon,
  FilterIcon,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@workspace/ui/components/popover";
import { useDebounce } from "../../../../hooks/use-debounce";

type Issue = Doc<"issues">;
type SortField = "title" | "type" | "status" | "_creationTime";
type SortDirection = "asc" | "desc";
type TimeRange = "all" | "7d" | "30d" | "90d" | "1y";

interface Filters {
  statuses: Issue["status"][];
  types: Issue["type"][];
  timeRange: TimeRange;
}

const TYPE_LABELS: Record<Issue["type"], string> = {
  bug: "Bug",
  feature: "Feature",
  task: "Task",
  docs: "Docs",
  ops: "Ops",
  security: "Security",
  perf: "Performance",
  ux: "UX",
};

const TYPE_COLORS: Record<Issue["type"], string> = {
  bug: "bg-red-100 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-400 dark:border-red-900",
  feature:
    "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-400 dark:border-purple-900",
  task: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-400 dark:border-blue-900",
  docs: "bg-cyan-100 text-cyan-700 border-cyan-200 dark:bg-cyan-950 dark:text-cyan-400 dark:border-cyan-900",
  ops: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-950 dark:text-orange-400 dark:border-orange-900",
  security:
    "bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-400 dark:border-rose-900",
  perf: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-400 dark:border-amber-900",
  ux: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-900",
};

const STATUS_LABELS: Record<Issue["status"], string> = {
  open: "Open",
  closed: "Closed",
  in_progress: "In Progress",
  on_hold: "On Hold",
  blocked: "Blocked",
  duplicate: "Duplicate",
  wont_fix: "Won't Fix",
};

const STATUS_VARIANTS: Record<
  Issue["status"],
  "default" | "secondary" | "destructive" | "outline"
> = {
  open: "default",
  closed: "secondary",
  in_progress: "default",
  on_hold: "outline",
  blocked: "destructive",
  duplicate: "outline",
  wont_fix: "secondary",
};

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function stripTagPrefix(title: string): string {
  return title.replace(/^\[[^\]]+\]:\s*/, "");
}

const SortIcon = ({
  field,
  sortField,
  sortDirection,
}: {
  field: SortField;
  sortField: SortField;
  sortDirection: SortDirection;
}) => {
  if (sortField !== field) {
    return <ArrowUpDown className="ml-2 size-4 text-muted-foreground/50" />;
  }
  return sortDirection === "asc" ? (
    <ArrowUp className="ml-2 size-4" />
  ) : (
    <ArrowDown className="ml-2 size-4" />
  );
};

const TIME_RANGE_LABELS: Record<TimeRange, string> = {
  all: "All time",
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  "90d": "Last 90 days",
  "1y": "Last year",
};

export const IssuesTable = () => {
  const clerkOrg = useOrganization();
  const clerkOrgId = clerkOrg?.organization?.id ?? "";
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [filters, setFilters] = useState<Filters>({
    statuses: [],
    types: [],
    timeRange: "all",
  });

  const paginatedIssues = usePaginatedQuery(
    api.private.issues.getMany,
    clerkOrgId && !debouncedSearchTerm
      ? {
          externalOrganizationId: clerkOrgId,
          statuses: filters.statuses.length > 0 ? filters.statuses : undefined,
          types: filters.types.length > 0 ? filters.types : undefined,
          timeRange:
            filters.timeRange !== "all" ? filters.timeRange : undefined,
        }
      : "skip",
    {
      initialNumItems: 10,
    }
  );

  const searchResults = useQuery(
    api.private.issues.searchByTitle,
    clerkOrgId && debouncedSearchTerm
      ? {
          externalOrganizationId: clerkOrgId,
          title: debouncedSearchTerm,
        }
      : "skip"
  );

  const {
    topElementRef,
    handleLoadMore,
    canLoadMore,
    isLoadingMore,
    isLoadingFirstPage,
  } = useInfiniteScroll({
    status: paginatedIssues.status,
    loadMore: paginatedIssues.loadMore,
    loadSize: 10,
  });

  const [sortField, setSortField] = useState<SortField>("_creationTime");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Note: When searching, we still need to apply filters client-side
  // because searchByTitle doesn't support filters yet
  const filteredSearchResults = useMemo((): Issue[] => {
    if (!searchResults || !debouncedSearchTerm) return [];

    let filtered: Issue[] = [...searchResults];

    // Apply status filter
    if (filters.statuses.length > 0) {
      filtered = filtered.filter((issue) =>
        filters.statuses.includes(issue.status)
      );
    }

    // Apply type filter
    if (filters.types.length > 0) {
      filtered = filtered.filter((issue) => filters.types.includes(issue.type));
    }

    // Apply time range filter
    if (filters.timeRange !== "all") {
      const now = Date.now();
      const ranges: Record<TimeRange, number> = {
        all: 0,
        "7d": 7 * 24 * 60 * 60 * 1000,
        "30d": 30 * 24 * 60 * 60 * 1000,
        "90d": 90 * 24 * 60 * 60 * 1000,
        "1y": 365 * 24 * 60 * 60 * 1000,
      };
      const minTime = now - ranges[filters.timeRange];
      filtered = filtered.filter((issue) => issue._creationTime >= minTime);
    }

    return filtered;
  }, [searchResults, filters, debouncedSearchTerm]);

  const issuesToDisplay = debouncedSearchTerm
    ? filteredSearchResults
    : paginatedIssues.results;

  const sortedIssues = useMemo((): Issue[] => {
    if (!issuesToDisplay) return [];

    return [...issuesToDisplay].sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case "title":
          comparison = a.title.localeCompare(b.title);
          break;
        case "type":
          comparison = a.type.localeCompare(b.type);
          break;
        case "status":
          comparison = a.status.localeCompare(b.status);
          break;
        case "_creationTime":
          comparison = a._creationTime - b._creationTime;
          break;
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [issuesToDisplay, sortField, sortDirection]);

  const hasActiveFilters =
    filters.statuses.length > 0 ||
    filters.types.length > 0 ||
    filters.timeRange !== "all";

  const clearFilters = () => {
    setFilters({
      statuses: [],
      types: [],
      timeRange: "all",
    });
  };

  const toggleStatusFilter = (status: Issue["status"]) => {
    setFilters((prev) => ({
      ...prev,
      statuses: prev.statuses.includes(status)
        ? prev.statuses.filter((s) => s !== status)
        : [...prev.statuses, status],
    }));
  };

  const toggleTypeFilter = (type: Issue["type"]) => {
    setFilters((prev) => ({
      ...prev,
      types: prev.types.includes(type)
        ? prev.types.filter((t) => t !== type)
        : [...prev.types, type],
    }));
  };

  const isSearching = searchTerm.length > 0;
  const isLoading = isSearching
    ? searchResults === undefined
    : isLoadingFirstPage;

  return (
    <div className="rounded-lg border bg-background">
      <div className="border-b px-6 py-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="relative w-full max-w-sm">
            <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <Input
              type="text"
              placeholder="Search issues..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-9 h-9 shadow-none border border-border"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Clear search"
              >
                <XIcon className="size-4" />
              </button>
            )}
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 gap-2">
                <FilterIcon className="size-4" />
                Filters
                {hasActiveFilters && (
                  <span className="ml-1 rounded-full bg-primary px-1.5 py-0.5 text-xs text-primary-foreground">
                    {filters.statuses.length +
                      filters.types.length +
                      (filters.timeRange !== "all" ? 1 : 0)}
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" align="start">
              <div className="space-y-4">
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Status</h4>
                  <div className="space-y-2">
                    {(Object.keys(STATUS_LABELS) as Issue["status"][]).map(
                      (status) => (
                        <label
                          key={status}
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <Checkbox
                            checked={filters.statuses.includes(status)}
                            onCheckedChange={() => toggleStatusFilter(status)}
                          />
                          <span className="text-sm">
                            {STATUS_LABELS[status]}
                          </span>
                        </label>
                      )
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Type</h4>
                  <div className="space-y-2">
                    {(Object.keys(TYPE_LABELS) as Issue["type"][]).map(
                      (type) => (
                        <label
                          key={type}
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <Checkbox
                            checked={filters.types.includes(type)}
                            onCheckedChange={() => toggleTypeFilter(type)}
                          />
                          <span className="text-sm">{TYPE_LABELS[type]}</span>
                        </label>
                      )
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Time Range</h4>
                  <Select
                    value={filters.timeRange}
                    onValueChange={(value) =>
                      setFilters((prev) => ({
                        ...prev,
                        timeRange: value as TimeRange,
                      }))
                    }
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(TIME_RANGE_LABELS) as TimeRange[]).map(
                        (range) => (
                          <SelectItem key={range} value={range}>
                            {TIME_RANGE_LABELS[range]}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                </div>
                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearFilters}
                    className="w-full"
                  >
                    Clear all filters
                  </Button>
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2">
            {filters.statuses.map((status) => (
              <Badge
                key={`status-${status}`}
                variant="secondary"
                className="gap-1.5"
              >
                Status: {STATUS_LABELS[status]}
                <button
                  onClick={() => toggleStatusFilter(status)}
                  className="ml-1 rounded-full hover:bg-secondary-foreground/20"
                  aria-label={`Remove ${STATUS_LABELS[status]} filter`}
                >
                  <XIcon className="size-3" />
                </button>
              </Badge>
            ))}
            {filters.types.map((type) => (
              <Badge
                key={`type-${type}`}
                variant="secondary"
                className="gap-1.5"
              >
                Type: {TYPE_LABELS[type]}
                <button
                  onClick={() => toggleTypeFilter(type)}
                  className="ml-1 rounded-full hover:bg-secondary-foreground/20"
                  aria-label={`Remove ${TYPE_LABELS[type]} filter`}
                >
                  <XIcon className="size-3" />
                </button>
              </Badge>
            ))}
            {filters.timeRange !== "all" && (
              <Badge variant="secondary" className="gap-1.5">
                {TIME_RANGE_LABELS[filters.timeRange]}
                <button
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, timeRange: "all" }))
                  }
                  className="ml-1 rounded-full hover:bg-secondary-foreground/20"
                  aria-label="Remove time range filter"
                >
                  <XIcon className="size-3" />
                </button>
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-6 text-xs text-muted-foreground hover:text-foreground"
            >
              Clear all
            </Button>
          </div>
        )}
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="px-6 py-4">
              <button
                className="flex items-center font-medium hover:text-foreground transition-colors"
                onClick={() => handleSort("title")}
              >
                Title
                <SortIcon
                  field="title"
                  sortField={sortField}
                  sortDirection={sortDirection}
                />
              </button>
            </TableHead>
            <TableHead className="px-6 py-4">
              <button className="flex items-center font-medium hover:text-foreground transition-colors">
                Updoots
              </button>
            </TableHead>
            <TableHead className="px-6 py-4">
              <button
                className="flex items-center font-medium hover:text-foreground transition-colors"
                onClick={() => handleSort("type")}
              >
                Type
                <SortIcon
                  field="type"
                  sortField={sortField}
                  sortDirection={sortDirection}
                />
              </button>
            </TableHead>
            <TableHead className="px-6 py-4">
              <button
                className="flex items-center font-medium hover:text-foreground transition-colors"
                onClick={() => handleSort("status")}
              >
                Status
                <SortIcon
                  field="status"
                  sortField={sortField}
                  sortDirection={sortDirection}
                />
              </button>
            </TableHead>
            <TableHead className="px-4 py-4 w-28">
              <button
                className="flex items-center font-medium hover:text-foreground transition-colors"
                onClick={() => handleSort("_creationTime")}
              >
                Created
                <SortIcon
                  field="_creationTime"
                  sortField={sortField}
                  sortDirection={sortDirection}
                />
              </button>
            </TableHead>
            <TableHead className="px-6 py-4 font-medium">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {(() => {
            if (isLoading) {
              return (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    Loading...
                  </TableCell>
                </TableRow>
              );
            }

            if (sortedIssues.length === 0) {
              return (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No issues found
                  </TableCell>
                </TableRow>
              );
            }

            return sortedIssues.map((issue: Issue) => (
              <TableRow className="hover:bg-muted/50" key={issue._id}>
                <TableCell className="px-6 py-4 font-medium max-w-[300px]">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="truncate block cursor-default">
                        {stripTagPrefix(issue.title)}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent side="top" sideOffset={4}>
                      {stripTagPrefix(issue.title)}
                    </TooltipContent>
                  </Tooltip>
                </TableCell>
                <TableCell className="px-6 py-4">
                  {issue.associatedWidgetConversations.length}{" "}
                  {/*TODO: + upvotes in forum.*/}
                </TableCell>
                <TableCell className="px-6 py-4">
                  <Badge variant="outline" className={TYPE_COLORS[issue.type]}>
                    {TYPE_LABELS[issue.type]}
                  </Badge>
                </TableCell>
                <TableCell className="px-6 py-4">
                  <Badge variant={STATUS_VARIANTS[issue.status]}>
                    {STATUS_LABELS[issue.status]}
                  </Badge>
                </TableCell>
                <TableCell className="px-4 py-4 text-muted-foreground text-xs">
                  {formatDate(issue._creationTime)}
                </TableCell>
                <TableCell className="px-6 py-4">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button className="size-8 p-0" size="sm" variant="ghost">
                        <MoreHorizontalIcon className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {/* Actions will be added here later */}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ));
          })()}
        </TableBody>
      </Table>
      {!isSearching && !isLoadingFirstPage && sortedIssues.length > 0 && (
        <div className="border-t">
          <InfiniteScrollTrigger
            ref={topElementRef}
            canLoadMore={canLoadMore}
            isLoadingMore={isLoadingMore}
            onLoadMore={handleLoadMore}
          />
        </div>
      )}
    </div>
  );
};
