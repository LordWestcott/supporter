"use client"

import * as React from "react"
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog"

import { cn } from "@workspace/ui/lib/utils"
import { buttonVariants } from "@workspace/ui/components/button"

/**
 * Renders the Radix AlertDialog Root element with a project-specific `data-slot`.
 *
 * @returns The AlertDialog Root element with `data-slot="alert-dialog"` and any provided props forwarded
 */
function AlertDialog({
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Root>) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
}

/**
 * Renders an AlertDialog trigger that forwards all props and includes a `data-slot="alert-dialog-trigger"` attribute for identification.
 *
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
 * Renders an AlertDialog Portal and attaches a `data-slot="alert-dialog-portal"`.
 *
 * @param props - Props forwarded to the underlying Portal component
 * @returns The Portal element for the AlertDialog
 */
function AlertDialogPortal({
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Portal>) {
  return (
    <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
  )
}

/**
 * Renders the dialog backdrop with project-specific animation and semi-transparent black styling.
 *
 * @param className - Additional CSS classes to merge with the component's default overlay classes
 * @returns A React element representing the alert dialog overlay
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
 * The content is centered, animated for open/close states, constrained responsively, and receives any
 * additional props passed through to Radix `AlertDialogPrimitive.Content`.
 *
 * @returns The rendered alert dialog content element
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
 * Renders the header section for an AlertDialog with project-specific layout and a `data-slot` attribute.
 *
 * @returns A `div` element used as the dialog header, with column flex layout, vertical gap, and responsive text alignment (center on small screens, left-aligned on larger screens).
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
 * Render the footer container for an AlertDialog with a responsive arrangement of its children.
 *
 * The footer uses a `data-slot="alert-dialog-footer"` attribute and applies layout classes that
 * stack children in reverse column order on small screens and arrange them in a row aligned to the end on larger screens.
 *
 * @returns A `div` element serving as the dialog footer with responsive layout classes and the `data-slot="alert-dialog-footer"` attribute.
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