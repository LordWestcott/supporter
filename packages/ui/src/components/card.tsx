import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

/**
 * Renders a container element styled as a card.
 *
 * Accepts standard div props and merges any `className` with the component's base styling.
 *
 * @param className - Additional CSS class names appended to the card's base classes
 * @returns A div element representing a card with consistent layout and styling
 */
function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders the header section of a card.
 *
 * @returns The header `div` element annotated with `data-slot="card-header"` and styled with the component's base header classes combined with any provided `className`.
 */
function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders a card title element with base typography and optional additional classes.
 *
 * @param className - Additional CSS class names appended to the base title styles.
 * @returns A div element with `data-slot="card-title"`, base title typography, and any provided classes.
 */
function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("leading-none font-semibold", className)}
      {...props}
    />
  )
}

/**
 * Renders a container for a card's descriptive text with muted, small typography.
 *
 * @returns A `div` element with `data-slot="card-description"` and `text-muted-foreground text-sm` styling; forwards `className` and all other `div` props to the element.
 */
function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

/**
 * Container element for action controls positioned within a Card layout.
 *
 * The element is annotated with `data-slot="card-action"` and accepts additional CSS classes via `className`.
 *
 * @returns The `div` element used to host card action content
 */
function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders the card's content area with horizontal padding and a data-slot attribute.
 *
 * @returns The `div` element used as the card content area with `px-6` horizontal padding and any additional classes merged via `className`.
 */
function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-6", className)}
      {...props}
    />
  )
}

/**
 * Render the card's footer area with consistent spacing and layout.
 *
 * @param className - Extra CSS classes to merge with the footer's defaults
 * @param props - Additional attributes forwarded to the underlying `div`
 * @returns A `div` element serving as the card footer
 */
function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-6 [.border-t]:pt-6", className)}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}