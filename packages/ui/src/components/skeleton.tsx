import { cn } from "@workspace/ui/lib/utils"

/**
 * Renders a styled skeleton placeholder div.
 *
 * @param className - Additional CSS class names to merge with the default skeleton classes
 * @param props - Other props spread onto the underlying `div` (e.g., id, style, aria-* attributes)
 * @returns A div element with `data-slot="skeleton"`, the base skeleton classes (`bg-accent animate-pulse rounded-md`), and any provided props
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-accent animate-pulse rounded-md", className)}
      {...props}
    />
  )
}

export { Skeleton }