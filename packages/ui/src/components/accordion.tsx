"use client"

import * as React from "react"
import * as AccordionPrimitive from "@radix-ui/react-accordion"
import { ChevronDownIcon } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

/**
 * Renders the accordion root element and attaches a data-slot attribute for styling hooks.
 *
 * @param props - Props forwarded to the underlying root element.
 * @returns A React element that renders the accordion root with the applied props and data-slot="accordion".
 */
function Accordion({
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return <AccordionPrimitive.Root data-slot="accordion" {...props} />
}

/**
 * Wraps Radix's Accordion Item with default border styling and a data-slot attribute.
 *
 * @param className - Additional CSS class names to merge with the default "border-b last:border-b-0" classes
 * @returns The rendered AccordionPrimitive.Item element with merged `className` and `data-slot="accordion-item"`
 */
function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("border-b last:border-b-0", className)}
      {...props}
    />
  )
}

/**
 * Renders an accordion header trigger that displays its children and a chevron icon and toggles the accordion item open/closed.
 *
 * @param className - Additional CSS classes to merge with the component's default trigger styles.
 * @param children - Trigger content rendered before the chevron icon.
 * @returns The trigger element rendered inside an accordion header with a `data-slot="accordion-trigger"` attribute.
 */
function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "focus-visible:border-ring focus-visible:ring-ring/50 flex flex-1 items-start justify-between gap-4 rounded-md py-4 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&[data-state=open]>svg]:rotate-180",
          className
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon className="text-muted-foreground pointer-events-none size-4 shrink-0 translate-y-0.5 transition-transform duration-200" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

/**
 * Renders an Accordion content panel using Radix's Content primitive with built-in animation, overflow handling, and inner padding.
 *
 * The component adds a data-slot of "accordion-content", applies open/closed animation classes and overflow-hidden, and wraps children in a padded inner container.
 *
 * @param className - Additional CSS classes applied to the inner content container.
 * @param children - Content to display inside the accordion panel.
 * @returns The rendered Accordion content element.
 */
function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down overflow-hidden text-sm"
      {...props}
    >
      <div className={cn("pt-0 pb-4", className)}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }