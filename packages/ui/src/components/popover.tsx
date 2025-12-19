"use client"

import * as React from "react"
import * as PopoverPrimitive from "@radix-ui/react-popover"

import { cn } from "@workspace/ui/lib/utils"

/**
 * Renders a popover root element and forwards all received props to it.
 *
 * @param props - Props to apply to the popover root element
 * @returns The rendered popover root element
 */
function Popover({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

/**
 * Renders a popover trigger element and forwards all received props to the underlying Radix Popover Trigger.
 *
 * @param props - Props forwarded to PopoverPrimitive.Trigger
 * @returns A PopoverPrimitive.Trigger element with `data-slot="popover-trigger"` and the provided props
 */
function PopoverTrigger({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

/**
 * Render popover content positioned relative to its trigger, mounted in a Radix Portal.
 *
 * Renders a styled PopoverPrimitive.Content element inside PopoverPrimitive.Portal and composes the component's default classes with any provided `className`.
 *
 * @param className - Additional CSS classes appended to the component's default styles.
 * @param align - Alignment of the content relative to the trigger; defaults to "center".
 * @param sideOffset - Distance in pixels between the trigger and the content; defaults to 4.
 * @returns The rendered popover content element.
 */
function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-md border p-4 shadow-md outline-hidden",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}

/**
 * Renders a Radix UI Popover Anchor with a `data-slot="popover-anchor"` attribute.
 *
 * @param props - Props forwarded to Radix Popover Anchor
 * @returns The Popover Anchor element
 */
function PopoverAnchor({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />
}

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor }