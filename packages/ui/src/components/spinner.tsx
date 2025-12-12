import { Loader2Icon } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

/**
 * Render a spinning loader icon with accessible status semantics.
 *
 * Renders a lucide-react `Loader2Icon` SVG configured with `role="status"`,
 * `aria-label="Loading"`, and a default `"size-4 animate-spin"` class.
 *
 * @param className - Additional class names to append to the default `"size-4 animate-spin"`.
 * @returns The configured `Loader2Icon` SVG element.
 */
function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <Loader2Icon
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }