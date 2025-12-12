"use client"

import * as React from "react"
import * as SheetPrimitive from "@radix-ui/react-dialog"
import { XIcon } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

/**
 * Wraps the Radix Sheet root, attaching a `data-slot="sheet"` attribute and forwarding all props.
 *
 * @param props - Props to be forwarded to the underlying Radix Sheet root
 * @returns A React element rendering the Radix Sheet root with `data-slot="sheet"`
 */
function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

/**
 * Renders a trigger element that opens or closes the sheet.
 *
 * @returns A React element configured as the sheet trigger with `data-slot="sheet-trigger"` and all forwarded props.
 */
function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

/**
 * Renders a close control for the sheet.
 *
 * @returns The sheet's close element with `data-slot="sheet-close"` that forwards received props.
 */
function SheetClose({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

/**
 * Portal container for sheet content.
 *
 * @returns A Radix Portal element that renders its children into a portal, includes `data-slot="sheet-portal"`, and forwards all received props.
 */
function SheetPortal({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

/**
 * Render the sheet overlay (backdrop) that appears behind sheet content.
 *
 * Applies the component's base placement, z-index, backdrop, and open/close animation classes and merges any additional `className` provided.
 *
 * @param className - Additional CSS classes to merge with the overlay's base styles
 * @returns The overlay element with base styling and merged classes
 */
function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
        className
      )}
      {...props}
    />
  )
}

/**
 * Render sheet content inside a portal with side-specific slide animations and an integrated close button.
 *
 * Renders a portaled sheet surface that includes an overlay, applies positioning and entrance/exit animations based on `side`, and mounts a close control inside the content.
 *
 * @param side - Placement of the sheet; one of `"top"`, `"right"`, `"bottom"`, or `"left"`. Controls the sheet's inset, sizing, border placement, and slide-in/out animation direction.
 * @returns The rendered sheet content React element.
 */
function SheetContent({
  className,
  children,
  side = "right",
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: "top" | "right" | "bottom" | "left"
}) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out fixed z-50 flex flex-col gap-4 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500",
          side === "right" &&
            "data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm",
          side === "left" &&
            "data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm",
          side === "top" &&
            "data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top inset-x-0 top-0 h-auto border-b",
          side === "bottom" &&
            "data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom inset-x-0 bottom-0 h-auto border-t",
          className
        )}
        {...props}
      >
        {children}
        <SheetPrimitive.Close className="ring-offset-background focus:ring-ring data-[state=open]:bg-secondary absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none">
          <XIcon className="size-4" />
          <span className="sr-only">Close</span>
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPortal>
  )
}

/**
 * Header container for a Sheet that applies vertical layout, spacing, and padding.
 *
 * Renders a div with `data-slot="sheet-header"` and composes the provided `className` with base header styles.
 *
 * @returns The header element for use inside a Sheet, containing any children passed via props.
 */
function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1.5 p-4", className)}
      {...props}
    />
  )
}

/**
 * Renders the sheet's footer area anchored to the bottom with spacing and padding.
 *
 * @returns A div element with `data-slot="sheet-footer"` and layout styles (`mt-auto`, column gap, and padding).
 */
function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

/**
 * Renders a sheet title element with sheet-specific `data-slot` and styling.
 *
 * @returns A `SheetPrimitive.Title` element with `data-slot="sheet-title"` and the component's default classes merged with any `className` provided.
 */
function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("text-foreground font-semibold", className)}
      {...props}
    />
  )
}

/**
 * Renders a styled description element for the sheet.
 *
 * Adds a `data-slot="sheet-description"` attribute, applies base muted-small text styling,
 * and forwards all received props to `SheetPrimitive.Description`.
 *
 * @returns The rendered `SheetPrimitive.Description` element
 */
function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}