"use client"

import * as React from "react"
import { Drawer as DrawerPrimitive } from "vaul"

import { cn } from "@workspace/ui/lib/utils"

/**
 * Renders the Drawer root element with a `data-slot="drawer"` attribute for composition and forwards all props.
 *
 * @returns The Drawer root element with `data-slot="drawer"` and any provided props applied.
 */
function Drawer({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  return <DrawerPrimitive.Root data-slot="drawer" {...props} />
}

/**
 * Renders a Drawer trigger element with a standardized `data-slot="drawer-trigger"` attribute.
 *
 * @param props - Props forwarded to the underlying Vaul `Trigger` primitive
 * @returns The rendered trigger element
 */
function DrawerTrigger({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

/**
 * Renders a Vaul Drawer Portal element with a standardized data-slot for composition.
 *
 * @returns The Drawer Portal element with `data-slot="drawer-portal"` and any provided props applied.
 */
function DrawerPortal({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />
}

/**
 * Renders a drawer close control with a data-slot of "drawer-close" and forwards all props.
 *
 * @returns A drawer close element with `data-slot="drawer-close"` and any provided props forwarded.
 */
function DrawerClose({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

/**
 * Renders the drawer overlay backdrop with standardized data-slot and entrance/exit animations.
 *
 * @param className - Additional CSS classes to merge with the overlay's default styling.
 * @returns The overlay element with data-slot="drawer-overlay" and composed classes
 */
function DrawerOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return (
    <DrawerPrimitive.Overlay
      data-slot="drawer-overlay"
      className={cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders the drawer's content inside a portal with an overlay and direction-aware styling.
 *
 * The component wraps Vaul's Drawer Content inside a DrawerPortal and inserts a DrawerOverlay.
 * It applies a composed `className` that provides base layout, state/direction-dependent sizing
 * and borders, and includes a small draggable handle. The rendered elements include
 * `data-slot="drawer-portal"` on the portal and `data-slot="drawer-content"` on the content.
 *
 * @param className - Additional CSS classes appended to the content's computed class list.
 * @param children - Content to render inside the drawer.
 * @returns A React element representing the composed drawer content.
 */
function DrawerContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content>) {
  return (
    <DrawerPortal data-slot="drawer-portal">
      <DrawerOverlay />
      <DrawerPrimitive.Content
        data-slot="drawer-content"
        className={cn(
          "group/drawer-content bg-background fixed z-50 flex h-auto flex-col",
          "data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80vh] data-[vaul-drawer-direction=top]:rounded-b-lg data-[vaul-drawer-direction=top]:border-b",
          "data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-[80vh] data-[vaul-drawer-direction=bottom]:rounded-t-lg data-[vaul-drawer-direction=bottom]:border-t",
          "data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:border-l data-[vaul-drawer-direction=right]:sm:max-w-sm",
          "data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=left]:border-r data-[vaul-drawer-direction=left]:sm:max-w-sm",
          className
        )}
        {...props}
      >
        <div className="bg-muted mx-auto mt-4 hidden h-2 w-[100px] shrink-0 rounded-full group-data-[vaul-drawer-direction=bottom]/drawer-content:block" />
        {children}
      </DrawerPrimitive.Content>
    </DrawerPortal>
  )
}

/**
 * Renders the header region for a Drawer with a standardized `data-slot` and responsive layout.
 *
 * The element centers its text when the drawer direction is `top` or `bottom` and uses left alignment on medium screens and up. All additional `div` props are forwarded.
 *
 * @returns A `div` element serving as the drawer header container.
 */
function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex flex-col gap-0.5 p-4 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center group-data-[vaul-drawer-direction=top]/drawer-content:text-center md:gap-1.5 md:text-left",
        className
      )}
      {...props}
    />
  )
}

/**
 * Footer container for the Drawer that anchors content to the bottom and provides vertical spacing.
 *
 * @param className - Additional CSS class names to apply to the footer container
 * @returns A div element rendered as the drawer footer container with spacing and layout classes applied
 */
function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

/**
 * Renders a Drawer title element with a standardized data-slot and base typography.
 *
 * @param className - Additional CSS classes to append to the component's default styles
 * @param props - All other props are forwarded to the underlying Vaul Drawer Title primitive
 * @returns The Drawer title element with merged className and default foreground font styling
 */
function DrawerTitle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn("text-foreground font-semibold", className)}
      {...props}
    />
  )
}

/**
 * Renders the drawer's descriptive text element with muted, small styling and a `data-slot="drawer-description"` attribute.
 *
 * @param className - Additional CSS classes to merge with the default muted small-text styles
 * @param props - Additional props forwarded to the underlying vaul Drawer Description primitive
 * @returns The rendered Drawer description element
 */
function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
}