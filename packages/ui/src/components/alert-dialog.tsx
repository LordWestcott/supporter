"use client"

import * as React from "react"
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog"

import { cn } from "@workspace/ui/lib/utils"
import { buttonVariants } from "@workspace/ui/components/button"

/**
 * Render a Radix AlertDialog Root element with the project `data-slot` attribute.
 *
 * @param props - Props forwarded to Radix UI's AlertDialog.Root
 * @returns The AlertDialog Root element with `data-slot="alert-dialog"`
 */
function AlertDialog({
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Root>) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
}

/**
 * Renders an AlertDialog trigger element that forwards all props and sets `data-slot="alert-dialog-trigger"`.
 *
 * @param props - Props forwarded to Radix UI's AlertDialog.Trigger
 * @returns The trigger element that toggles the alert dialog when activated.
 */
function AlertDialogTrigger({
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Trigger>) {
  return (
    <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
  )
}

/**
 * Renders an AlertDialog portal and adds a fixed `data-slot="alert-dialog-portal"` attribute.
 *
 * @param props - Props forwarded to Radix UI's AlertDialog Primitive Portal
 * @returns The portal element for the alert dialog
 */
function AlertDialogPortal({
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Portal>) {
  return (
    <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
  )
}

/**
 * Renders the alert dialog overlay with default animations and a semi-transparent black backdrop.
 *
 * @param className - Additional CSS classes to merge with the overlay's defaults
 * @returns The overlay element
 */
function AlertDialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Overlay>) {
  return (
    <AlertDialogPrimitive.Overlay
      data-slot="alert-dialog-overlay"
      className={cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders alert dialog content inside a portal with an overlay and project-specific styling.
 *
 * The element is centered, responsive, includes open/close animations, and forwards all received props
 * to the underlying Radix AlertDialog.Content.
 *
 * @returns The alert dialog content React element wrapped in a portal and overlay
 */
function AlertDialogContent({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Content>) {
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog-content"
        className={cn(
          "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg duration-200 sm:max-w-lg",
          className
        )}
        {...props}
      />
    </AlertDialogPortal>
  )
}

/**
 * Renders the AlertDialog header container with a project-specific layout and a `data-slot` attribute.
 *
 * @returns A `div` element used as the dialog header with column flex layout, a vertical gap, and responsive text alignment (center on small screens, left on larger screens).
 */
function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
      {...props}
    />
  )
}

/**
 * Renders the AlertDialog footer container with responsive layout and a `data-slot` attribute.
 *
 * The element stacks children in reverse column order on small screens and arranges them in a row aligned to the end on larger screens.
 *
 * @returns A `div` element with responsive footer layout and `data-slot="alert-dialog-footer"`.
 */
function AlertDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders the AlertDialog title element with project-specific styling and a data-slot attribute.
 *
 * @returns A React element rendering the dialog title with applied typography classes and `data-slot="alert-dialog-title"`.
 */
function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn("text-lg font-semibold", className)}
      {...props}
    />
  )
}

/**
 * Renders the dialog description element with project default styles and a data-slot attribute.
 *
 * @param className - Additional CSS classes to merge with the default description styles
 * @returns A Description element for the alert dialog with composed classes and `data-slot="alert-dialog-description"`
 */
function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

/**
 * Renders an AlertDialog action button with the project's default button styling.
 *
 * @param className - Additional CSS classes to merge with the default button styles.
 * @returns The AlertDialog action element.
 */
function AlertDialogAction({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Action>) {
  return (
    <AlertDialogPrimitive.Action
      className={cn(buttonVariants(), className)}
      {...props}
    />
  )
}

/**
 * Renders the AlertDialog cancel control with outline button styling and forwards all props to the underlying primitive.
 *
 * @returns The AlertDialog cancel element styled as an outline variant.
 */
function AlertDialogCancel({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Cancel>) {
  return (
    <AlertDialogPrimitive.Cancel
      className={cn(buttonVariants({ variant: "outline" }), className)}
      {...props}
    />
  )
}

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
}