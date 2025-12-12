"use client"

import * as React from "react"
import * as SeparatorPrimitive from "@radix-ui/react-separator"

import { cn } from "@workspace/ui/lib/utils"

/**
 * Render a styled separator element with configurable orientation and decorative behavior.
 *
 * @param className - Additional CSS class names to apply to the separator.
 * @param orientation - Separator orientation, either "horizontal" or "vertical". Defaults to "horizontal".
 * @param decorative - If `true`, marks the separator as decorative for assistive technologies. Defaults to `true`.
 * @returns A React element representing the configured separator.
 */
function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        "bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px",
        className
      )}
      {...props}
    />
  )
}

export { Separator }