import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

/**
 * Render a textarea with the component's default UI classes and optional additional classes; all other textarea props are forwarded to the native element.
 *
 * @param className - Optional additional CSS classes appended to the default class list.
 * @param props - Remaining native textarea props that are spread onto the element.
 * @returns The rendered textarea element.
 */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }