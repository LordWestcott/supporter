"use client"

import * as CollapsiblePrimitive from "@radix-ui/react-collapsible"

/**
 * Wraps Radix's Collapsible.Root and attaches a data-slot="collapsible" attribute.
 *
 * @param props - Props forwarded to the underlying CollapsiblePrimitive.Root
 * @returns The rendered CollapsiblePrimitive.Root element with `data-slot="collapsible"` and forwarded props
 */
function Collapsible({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Root>) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

/**
 * Wraps Radix's CollapsibleTrigger and sets `data-slot="collapsible-trigger"`.
 *
 * @returns A CollapsibleTrigger element with `data-slot="collapsible-trigger"` and the received props forwarded
 */
function CollapsibleTrigger({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>) {
  return (
    <CollapsiblePrimitive.CollapsibleTrigger
      data-slot="collapsible-trigger"
      {...props}
    />
  )
}

/**
 * Render a collapsible content element that sets data-slot="collapsible-content".
 *
 * @param props - Props applied to the rendered element; all props are forwarded to the underlying CollapsibleContent component
 * @returns The rendered collapsible content element
 */
function CollapsibleContent({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>) {
  return (
    <CollapsiblePrimitive.CollapsibleContent
      data-slot="collapsible-content"
      {...props}
    />
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }