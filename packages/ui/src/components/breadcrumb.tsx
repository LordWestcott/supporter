import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { ChevronRight, MoreHorizontal } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

/**
 * Breadcrumb navigation container.
 *
 * @returns A `nav` element configured with `aria-label="breadcrumb"` and `data-slot="breadcrumb"` with any provided props applied.
 */
function Breadcrumb({ ...props }: React.ComponentProps<"nav">) {
  return <nav aria-label="breadcrumb" data-slot="breadcrumb" {...props} />
}

/**
 * Renders an ordered list element used to contain breadcrumb items.
 *
 * The element receives default layout and typography classes for breadcrumb presentation;
 * any `className` provided will be merged with these defaults and all other props are
 * forwarded to the `<ol>` element.
 *
 * @param className - Additional CSS class names to merge with the component's defaults
 * @param props - Additional attributes to spread onto the rendered `<ol>` element
 * @returns The rendered `<ol>` element serving as the breadcrumb list
 */
function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "text-muted-foreground flex flex-wrap items-center gap-1.5 text-sm break-words sm:gap-2.5",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders a breadcrumb list item with default inline layout and slot metadata.
 *
 * @returns The rendered `<li>` element configured as a breadcrumb item.
 */
function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    />
  )
}

/**
 * Renders a breadcrumb link element, optionally using a provided child element instead of an anchor.
 *
 * @param asChild - When `true`, the component renders the provided child element in place of an `<a>` so the caller can control the actual element and its semantics.
 * @param props - Remaining props are forwarded to the rendered element.
 * @returns A JSX element representing the breadcrumb link with composed class names and forwarded props.
 */
function BreadcrumbLink({
  asChild,
  className,
  ...props
}: React.ComponentProps<"a"> & {
  asChild?: boolean
}) {
  const Comp = asChild ? Slot : "a"

  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn("hover:text-foreground transition-colors", className)}
      {...props}
    />
  )
}

/**
 * Renders a breadcrumb page label for the current location in the breadcrumb trail.
 *
 * @returns A `span` element marked as the current breadcrumb item (`role="link"`, `aria-disabled="true"`, `aria-current="page"`) with styling and any forwarded props.
 */
function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn("text-foreground font-normal", className)}
      {...props}
    />
  )
}

/**
 * Renders a breadcrumb separator list item that displays a separator icon or provided content.
 *
 * The element uses role="presentation" and aria-hidden="true" so it is ignored by assistive technologies.
 *
 * @param children - Optional custom content to render inside the separator; if omitted, a right-chevron icon is rendered.
 * @param className - Additional CSS classes to merge with the component's default selector for sizing child SVGs.
 * @returns The rendered `<li>` separator element for use inside a breadcrumb list.
 */
function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("[&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? <ChevronRight />}
    </li>
  )
}

/**
 * Renders a non-interactive breadcrumb ellipsis used to indicate collapsed breadcrumbs.
 *
 * Renders a span with presentation semantics and `aria-hidden="true"` containing a MoreHorizontal icon
 * and a screen-reader-only "More" label.
 *
 * @param className - Additional CSS class names to apply to the root span
 * @returns A span element containing the ellipsis icon and an accessible "More" label
 */
function BreadcrumbEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn("flex size-9 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontal className="size-4" />
      <span className="sr-only">More</span>
    </span>
  )
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
}