import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@workspace/ui/lib/utils"

/**
 * Renders a styled container for empty states.
 *
 * @param className - Additional CSS classes to merge with the component's default styles
 * @param props - Other props are forwarded to the underlying `div` element
 * @returns The `div` element used as the empty-state wrapper
 */
function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-6 rounded-lg border-dashed p-6 text-center text-balance md:p-12",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders the header area for an empty-state layout.
 *
 * @param className - Additional class names to merge with the component's base styles
 * @returns A div element configured as the empty-header slot with centered header styling
 */
function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={cn(
        "flex max-w-sm flex-col items-center gap-2 text-center",
        className
      )}
      {...props}
    />
  )
}

const emptyMediaVariants = cva(
  "flex shrink-0 items-center justify-center mb-2 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "bg-muted text-foreground flex size-10 shrink-0 items-center justify-center rounded-lg [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

/**
 * Renders a styled container for empty-state media or icons with variant-driven styling.
 *
 * @param variant - Visual variant to apply: `"default"` (transparent layout) or `"icon"` (centered icon with muted background and rounded container).
 * @returns The div element used as the empty-state media/icon slot with appropriate classes and data attributes.
 */
function EmptyMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof emptyMediaVariants>) {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

/**
 * Renders the title area for an empty-state component.
 *
 * Renders a div with data-slot="empty-title" and default title typography classes; accepts and applies additional props and className.
 *
 * @returns A div element used as the empty-state title with base title styling and any provided classes/props
 */
function EmptyTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-title"
      className={cn("text-lg font-medium tracking-tight", className)}
      {...props}
    />
  )
}

/**
 * Renders the description area for an empty state.
 *
 * Applies muted text styling and link-specific styles (underline, hover color, underline offset),
 * and forwards any additional props to the underlying element.
 *
 * @param className - Additional CSS classes to merge with the component's default classes
 * @returns A div with data-slot="empty-description" containing the provided children and styling
 */
function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        "text-muted-foreground [&>a:hover]:text-primary text-sm/relaxed [&>a]:underline [&>a]:underline-offset-4",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders a centered container for empty-state content.
 *
 * @returns A div element serving as the empty-state content container with layout and typography classes applied.
 */
function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center gap-4 text-sm text-balance",
        className
      )}
      {...props}
    />
  )
}

export {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
}