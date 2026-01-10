import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@workspace/ui/lib/utils"
import { Separator } from "@workspace/ui/components/separator"

/**
 * Renders a vertical container for grouping Item slots.
 *
 * The element includes semantic role="list" and a data-slot="item-group" attribute
 * to support slot-aware composition and styling.
 *
 * @returns The rendered div element serving as an item group container.
 */
function ItemGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="list"
      data-slot="item-group"
      className={cn("group/item-group flex flex-col", className)}
      {...props}
    />
  )
}

/**
 * Renders a horizontal separator configured for the item slot.
 *
 * @returns A Separator element with `data-slot="item-separator"`, horizontal orientation, and the base `my-0` class merged with any provided `className`
 */
function ItemSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="item-separator"
      orientation="horizontal"
      className={cn("my-0", className)}
      {...props}
    />
  )
}

const itemVariants = cva(
  "group/item flex items-center border border-transparent text-sm rounded-md transition-colors [a]:hover:bg-accent/50 [a]:transition-colors duration-100 flex-wrap outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border-border",
        muted: "bg-muted/50",
      },
      size: {
        default: "p-4 gap-4 ",
        sm: "py-3 px-4 gap-2.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/**
 * Renders a composable item container that exposes variant and size styling and a `data-slot="item"` hook.
 *
 * The component applies variant- and size-specific classes, sets `data-variant` and `data-size` attributes, and can
 * render either a plain `div` or delegate rendering to a Radix `Slot` when `asChild` is `true`.
 *
 * @param className - Additional classes to merge with the computed item classes
 * @param variant - Visual variant to apply (controls background/border styles)
 * @param size - Size preset to apply (controls padding and gap)
 * @param asChild - When `true`, uses a `Slot` so a child element becomes the rendered element; otherwise renders a `div`
 * @returns A JSX element representing the styled item container
 */
function Item({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof itemVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "div"
  return (
    <Comp
      data-slot="item"
      data-variant={variant}
      data-size={size}
      className={cn(itemVariants({ variant, size, className }))}
      {...props}
    />
  )
}

const itemMediaVariants = cva(
  "flex shrink-0 items-center justify-center gap-2 group-has-[[data-slot=item-description]]/item:self-start [&_svg]:pointer-events-none group-has-[[data-slot=item-description]]/item:translate-y-0.5",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "size-8 border rounded-sm bg-muted [&_svg:not([class*='size-'])]:size-4",
        image:
          "size-10 rounded-sm overflow-hidden [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

/**
 * Renders the item's media container and applies variant-specific styling.
 *
 * @param variant - Controls the media styling. `"default"` applies no special sizing, `"icon"` styles the media as a small icon container, and `"image"` styles the media as an image container with overflow and cover behavior.
 * @returns A div element representing the item media slot with variant-aware classes and attributes.
 */
function ItemMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof itemMediaVariants>) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      className={cn(itemMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

/**
 * Renders the item's content container and exposes a composable `data-slot="item-content"`.
 *
 * The element applies layout classes to grow by default and collapse to intrinsic size when adjacent to another `item-content` slot.
 *
 * @returns A `div` element that serves as the item's content area with layout classes and `data-slot="item-content"`.
 */
function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn(
        "flex flex-1 flex-col gap-1 [&+[data-slot=item-content]]:flex-none",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders the title area for an item with compact typography and horizontal spacing.
 *
 * @param className - Additional CSS classes to apply to the title container
 * @returns The rendered title element for use inside an Item
 */
function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn(
        "flex w-fit items-center gap-2 text-sm leading-snug font-medium",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders the description area for an Item with muted, truncated text and anchor styling.
 *
 * @param className - Optional additional CSS classes to apply to the description paragraph
 * @returns A paragraph element used as the item's description content (forwards all native paragraph props)
 */
function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn(
        "text-muted-foreground line-clamp-2 text-sm leading-normal font-normal text-balance",
        "[&>a:hover]:text-primary [&>a]:underline [&>a]:underline-offset-4",
        className
      )}
      {...props}
    />
  )
}

/**
 * Container for item action controls that lays out children horizontally with consistent spacing.
 *
 * @param className - Additional CSS classes merged with the component's base classes
 * @param props - Additional props forwarded to the underlying `div`
 * @returns A `div` element that wraps and positions action elements for an item
 */
function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-actions"
      className={cn("flex items-center gap-2", className)}
      {...props}
    />
  )
}

/**
 * Renders the header region for an item, laying out content on opposite sides.
 *
 * @returns The header element for an item with spacing and alignment applied.
 */
function ItemHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-header"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders the footer section for an Item, arranging child content horizontally and spacing it between edges.
 *
 * @returns A `div` element that serves as the item's footer container.
 */
function ItemFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-footer"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

export {
  Item,
  ItemMedia,
  ItemContent,
  ItemActions,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
  ItemDescription,
  ItemHeader,
  ItemFooter,
}