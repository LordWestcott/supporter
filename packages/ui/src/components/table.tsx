"use client"

import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

/**
 * Render a responsive table wrapped in a horizontally scrollable container.
 *
 * The component applies standardized `data-slot` attributes and composes the provided
 * `className` with default table classes before forwarding all other props to the
 * underlying `<table>` element.
 *
 * @param className - Additional class names merged with the component's default table classes
 * @param props - Additional props forwarded to the underlying `<table>` element
 * @returns A `<div>` container with `data-slot="table-container"` that contains a `<table>` element with `data-slot="table"`
 */
function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto"
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom text-sm", className)}
        {...props}
      />
    </div>
  )
}

/**
 * Renders a table header (`thead`) element with a standardized className and `data-slot` attribute for styling.
 *
 * @param className - Additional CSS classes to merge with the default header classes
 * @returns The rendered `thead` element with applied classes and any forwarded props
 */
function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:border-b", className)}
      {...props}
    />
  )
}

/**
 * Renders a styled `tbody` element with a data-slot for styling hooks.
 *
 * @param className - Additional CSS classes to merge with the component's default classes
 * @param props - Additional `tbody` props are forwarded to the underlying element
 * @returns The rendered `tbody` element configured for the design system (`data-slot="table-body"`)
 */
function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  )
}

/**
 * Renders a styled table footer element and forwards all provided props.
 *
 * @returns A `<tfoot>` element with `data-slot="table-footer"`, default styling classes, and any additional props forwarded to the element.
 */
function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "bg-muted/50 border-t font-medium [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders a table row element with standardized styling hooks.
 *
 * Accepts all standard <tr> props and forwards them to the rendered element.
 *
 * @param className - Additional CSS class names appended to the component's default classes
 * @returns A `<tr>` element with a `data-slot="table-row"` attribute and composed className for consistent styling
 */
function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders a styled table header cell with the `data-slot="table-head"` attribute for styling hooks.
 *
 * @returns The rendered `th` element with standardized classes (spacing, alignment, font weight, and checkbox handling) and any forwarded props.
 */
function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders a table cell element with standardized utility classes and a `data-slot` for styling hooks.
 *
 * Applies padding, vertical alignment, and whitespace rules, and adjusts layout when a checkbox is present. All other props are forwarded to the underlying `td` element.
 *
 * @returns A `td` element with the component's classes and forwarded props
 */
function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders a table caption element with standardized styling and a data-slot for customization.
 *
 * @param className - Additional class names to merge with the component's default styles
 * @returns The rendered caption element configured for use as a table caption
 */
function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("text-muted-foreground mt-4 text-sm", className)}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}