import * as React from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon,
} from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import { buttonVariants, type Button } from "@workspace/ui/components/button"

/**
 * Renders a navigation wrapper for pagination UI.
 *
 * The element includes role="navigation", aria-label="pagination", and data-slot="pagination".
 * The provided `className` is merged with base layout classes and any other props are forwarded to the <nav>.
 *
 * @returns The rendered navigation element used to contain pagination controls.
 */
function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}

/**
 * Container element that groups pagination items inside an unordered list.
 *
 * @param className - Additional CSS classes to merge with the default layout classes
 * @returns The rendered `<ul>` element used as the pagination content container
 */
function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex flex-row items-center gap-1", className)}
      {...props}
    />
  )
}

/**
 * Renders a pagination list item element used as a slot for page controls.
 *
 * @returns A `li` element with `data-slot="pagination-item"` that forwards the provided list-item props
 */
function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">

/**
 * Renders a pagination link anchor with appropriate styling and ARIA state when active.
 *
 * When `isActive` is true, the link receives active styling and `aria-current="page"`.
 *
 * @param className - Additional CSS classes to apply to the anchor
 * @param isActive - Whether this link represents the current page
 * @param size - Size variant forwarded to the underlying button styles
 * @returns The anchor element for a pagination control
 */
function PaginationLink({
  className,
  isActive,
  size = "icon",
  ...props
}: PaginationLinkProps) {
  return (
    <a
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      className={cn(
        buttonVariants({
          variant: isActive ? "outline" : "ghost",
          size,
        }),
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders the previous-page pagination control with an accessible label and icon.
 *
 * The control has aria-label="Go to previous page", displays a left chevron icon,
 * and shows the text "Previous" on screens `sm` and larger.
 *
 * @returns The pagination link element configured as the previous-page control
 */
function PaginationPrevious({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="default"
      className={cn("gap-1 px-2.5 sm:pl-2.5", className)}
      {...props}
    >
      <ChevronLeftIcon />
      <span className="hidden sm:block">Previous</span>
    </PaginationLink>
  )
}

/**
 * Renders a pagination "Next" link with a right-pointing chevron and visible text on larger screens.
 *
 * @returns The pagination link element labeled "Next" with a right chevron icon.
 */
function PaginationNext({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      size="default"
      className={cn("gap-1 px-2.5 sm:pr-2.5", className)}
      {...props}
    >
      <span className="hidden sm:block">Next</span>
      <ChevronRightIcon />
    </PaginationLink>
  )
}

/**
 * Renders a non-interactive pagination ellipsis used to indicate more pages.
 *
 * The element contains a horizontal ellipsis icon and a screen-reader-only label "More pages" for accessibility.
 *
 * @returns A span element containing the ellipsis icon and the hidden "More pages" label
 */
function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn("flex size-9 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontalIcon className="size-4" />
      <span className="sr-only">More pages</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
}