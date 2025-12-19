"use client"

import * as React from "react"
import * as AvatarPrimitive from "@radix-ui/react-avatar"

import { cn } from "@workspace/ui/lib/utils"

/**
 * Render a styled Avatar root element that forwards props to Radix Avatar.Root.
 *
 * @param className - Additional CSS class names merged with the component's default avatar styles
 * @returns The Radix Avatar.Root element with default avatar styling and a `data-slot="avatar"` attribute
 */
function Avatar({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(
        "relative flex size-8 shrink-0 overflow-hidden rounded-full",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders a styled Radix Avatar Image element with default sizing and merged class names.
 *
 * @returns The Avatar Image element with "aspect-square size-full" applied, `className` merged, and all other props forwarded.
 */
function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full", className)}
      {...props}
    />
  )
}

/**
 * Renders a fallback element displayed when an avatar image is unavailable.
 *
 * @param className - Additional CSS classes to merge with the component's default styles.
 * @returns The fallback element containing centered content with a rounded, muted background.
 */
function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "bg-muted flex size-full items-center justify-center rounded-full",
        className
      )}
      {...props}
    />
  )
}

export { Avatar, AvatarImage, AvatarFallback }