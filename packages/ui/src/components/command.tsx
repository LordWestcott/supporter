"use client"

import * as React from "react"
import { Command as CommandPrimitive } from "cmdk"
import { SearchIcon } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"

/**
 * Renders a styled command container with default layout, sizing, rounded corners, and a data-slot attribute.
 *
 * @returns A CommandPrimitive element with default styles and the provided `className` merged into its class list.
 */
function Command({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        "bg-popover text-popover-foreground flex h-full w-full flex-col overflow-hidden rounded-md",
        className
      )}
      {...props}
    />
  )
}

/**
 * Render a Dialog containing a styled command palette with accessible metadata.
 *
 * Renders a Dialog whose content is a Command wrapper; includes a screen-reader-only
 * header with the provided title and description and forwards remaining Dialog props.
 *
 * @param title - Dialog title used for accessibility (default: "Command Palette")
 * @param description - Dialog description used for accessibility (default: "Search for a command to run...")
 * @param children - Command subtree to render inside the palette
 * @param className - Additional classes applied to the DialogContent container
 * @param showCloseButton - Whether to show the DialogContent close button (default: true)
 * @param props - Additional Dialog props that are forwarded to the Dialog component
 * @returns The Dialog React element containing the command palette
 */
function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof Dialog> & {
  title?: string
  description?: string
  className?: string
  showCloseButton?: boolean
}) {
  return (
    <Dialog {...props}>
      <DialogHeader className="sr-only">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogContent
        className={cn("overflow-hidden p-0", className)}
        showCloseButton={showCloseButton}
      >
        <Command className="[&_[cmdk-group-heading]]:text-muted-foreground **:data-[slot=command-input-wrapper]:h-12 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group]]:px-2 [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5">
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Render a styled command-palette input with a leading search icon and transparent background.
 *
 * Renders a wrapper containing a search icon and a CommandPrimitive.Input, and forwards all received props to the underlying input component.
 *
 * @returns The rendered command input element
 */
function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div
      data-slot="command-input-wrapper"
      className="flex h-9 items-center gap-2 border-b px-3"
    >
      <SearchIcon className="size-4 shrink-0 opacity-50" />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          "placeholder:text-muted-foreground flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      />
    </div>
  )
}

/**
 * Styled wrapper around `CommandPrimitive.List` that provides a scrollable list area
 * constrained for use inside the command palette.
 *
 * @returns The rendered `CommandPrimitive.List` element with max-height, vertical scrolling, and `data-slot="command-list"`.
 */
function CommandList({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        "max-h-[300px] scroll-py-1 overflow-x-hidden overflow-y-auto",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders a styled empty-state element for the command palette.
 *
 * @param props - Props forwarded to the underlying `CommandPrimitive.Empty` element.
 * @returns The rendered `CommandPrimitive.Empty` element with default styling and `data-slot="command-empty"`.
 */
function CommandEmpty({
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className="py-6 text-center text-sm"
      {...props}
    />
  )
}

/**
 * Renders a styled wrapper around cmdk's CommandPrimitive.Group.
 *
 * @param className - Additional CSS class names to merge with the component's default styles.
 * @returns The rendered CommandPrimitive.Group element with preset styling and merged `className`.
 */
function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "text-foreground [&_[cmdk-group-heading]]:text-muted-foreground overflow-hidden p-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders a styled divider used between command palette groups or items.
 *
 * @returns A <CommandPrimitive.Separator> element with `data-slot="command-separator"` and default separator styling; additional props are forwarded to the underlying element.
 */
function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn("bg-border -mx-1 h-px", className)}
      {...props}
    />
  )
}

/**
 * Renders a styled command palette item for use inside the Command components.
 *
 * Merges the provided `className` with default surface and state styles and forwards all other props to `CommandPrimitive.Item`.
 *
 * @param className - Additional CSS class names to apply to the item
 * @returns A `CommandPrimitive.Item` element with the component's default styling and forwarded props
 */
function CommandItem({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground [&_svg:not([class*='text-'])]:text-muted-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

/**
 * Renders a right-aligned keyboard shortcut label for a command item.
 *
 * The element is a styled `span` with `data-slot="command-shortcut"` for placement
 * inside command items and a compact, monospace-like appearance.
 *
 * @returns The rendered `span` used to display a command shortcut. 
 */
function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        "text-muted-foreground ml-auto text-xs tracking-widest",
        className
      )}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}