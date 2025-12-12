"use client"

import * as React from "react"
import * as HoverCardPrimitive from "@radix-ui/react-hover-card"

import { cn } from "@workspace/ui/lib/utils"

/**
 * Wraps the Radix HoverCard root, forwarding all props and adding a data-slot attribute.
 *
 * @returns A React element that renders `HoverCardPrimitive.Root` with `data-slot="hover-card"` and all supplied props.
 */
function HoverCard({
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Root>) {
  return <HoverCardPrimitive.Root data-slot="hover-card" {...props} />
}

/**
 * Renders the trigger element for the HoverCard and forwards all props to the underlying Radix primitive.
 *
 * @returns A React element that serves as the HoverCard trigger with the provided props and a `data-slot="hover-card-trigger"` attribute.
 */
function HoverCardTrigger({
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Trigger>) {
  return (
    <HoverCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />
  )
}

/**
 * Renders hover card content inside a portal with built-in styling and entry/exit animations.
 *
 * @param className - Additional CSS class names appended to the component's composed styles
 * @param align - Content alignment relative to the trigger; defaults to `"center"`
 * @param sideOffset - Distance in pixels between the content and the trigger; defaults to `4`
 * @returns A React element that displays the hover card content within a portal
 */
function HoverCardContent({
  className,
  align = "center",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Content>) {
  return (
    <HoverCardPrimitive.Portal data-slot="hover-card-portal">
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-64 origin-(--radix-hover-card-content-transform-origin) rounded-md border p-4 shadow-md outline-hidden",
          className
        )}
        {...props}
      />
    </HoverCardPrimitive.Portal>
  )
}

export { HoverCard, HoverCardTrigger, HoverCardContent }