import { cn } from "@workspace/ui/lib/utils"

/**
 * Renders a stylized keyboard key element with preset utility classes and a data-slot of `kbd`.
 *
 * Applies default utility classes, merges any provided `className`, and spreads remaining props onto the rendered element.
 *
 * @param className - Additional CSS class names to merge with the component's default classes
 * @returns The rendered `kbd` element with predefined styling and any provided props applied
 */
function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "bg-muted text-muted-foreground pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-sm px-1 font-sans text-xs font-medium select-none",
        "[&_svg:not([class*='size-'])]:size-3",
        "[[data-slot=tooltip-content]_&]:bg-background/20 [[data-slot=tooltip-content]_&]:text-background dark:[[data-slot=tooltip-content]_&]:bg-background/10",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders a keyboard-key group as a `<kbd>` element with inline-flex layout and gap spacing.
 *
 * @returns A `<kbd>` element with `data-slot="kbd-group"`, inline-flex alignment, a small gap between children, and any additional `className` or props applied.
 */
function KbdGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

export { Kbd, KbdGroup }