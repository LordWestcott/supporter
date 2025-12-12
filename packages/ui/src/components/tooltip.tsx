"use client"

import * as React from "react"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"

import { cn } from "@workspace/ui/lib/utils"

/**
 * Wraps Radix's TooltipProvider to apply a default open delay and a data-slot attribute.
 *
 * @param delayDuration - Milliseconds to wait before showing the tooltip (default: 0)
 * @returns A TooltipPrimitive.Provider React element with `data-slot="tooltip-provider"` and all other props forwarded
 */
function TooltipProvider({
  delayDuration = 0,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      {...props}
    />
  )
}

/**
 * Renders a Tooltip root wrapped with the library's TooltipProvider.
 *
 * @param props - Props forwarded to the underlying Radix `TooltipPrimitive.Root`
 * @returns A React element containing the Tooltip root within the TooltipProvider
 */
function Tooltip({
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return (
    <TooltipProvider>
      <TooltipPrimitive.Root data-slot="tooltip" {...props} />
    </TooltipProvider>
  )
}

/**
 * Render a Tooltip trigger element that forwards all received props and sets a `data-slot`.
 *
 * @param props - Props forwarded to the underlying Radix Tooltip Trigger component
 * @returns The rendered Tooltip Trigger element
 */
function TooltipTrigger({
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

/**
 * Renders tooltip content inside a portal with themed styling, entrance/exit animations, and an arrow.
 *
 * @param className - Additional CSS classes to merge with the component's default styles.
 * @param sideOffset - Distance in pixels between the trigger and the content; defaults to `0`.
 * @param children - Elements displayed inside the tooltip panel.
 * @returns The tooltip content element (wrapped in a portal) including an arrow element.
 */
function TooltipContent({
  className,
  sideOffset = 0,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          "bg-foreground text-background animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-fit origin-(--radix-tooltip-content-transform-origin) rounded-md px-3 py-1.5 text-xs text-balance",
          className
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow className="bg-foreground fill-foreground z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px]" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }