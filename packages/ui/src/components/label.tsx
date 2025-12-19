"use client"

import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"

import { cn } from "@workspace/ui/lib/utils"

/**
 * Renders a label element with standardized styling and a `data-slot` of `"label"`.
 *
 * @param className - Additional CSS classes appended to the component's default class list
 * @param props - Remaining props forwarded to `LabelPrimitive.Root`
 * @returns The `LabelPrimitive.Root` element with composed classes and `data-slot="label"`
 */
function Label({
  className,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Label }