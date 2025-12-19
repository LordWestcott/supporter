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
 * Renders a CollapsibleTrigger wrapper that adds `data-slot="collapsible-trigger"`.
 *
 * @returns A CollapsibleTrigger element with `data-slot="collapsible-trigger"` and the provided props applied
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
 * Renders a CollapsibleContent element with `data-slot="collapsible-content"` and forwards all props to the underlying Radix primitive.
 *
 * @param props - Props forwarded to the underlying CollapsiblePrimitive.CollapsibleContent
 * @returns The rendered CollapsibleContent element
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