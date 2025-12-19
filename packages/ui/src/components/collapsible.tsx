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
 * Renders Radix's CollapsibleTrigger with a `data-slot="collapsible-trigger"` attribute and forwards received props.
 *
 * @returns A CollapsibleTrigger element with `data-slot="collapsible-trigger"` and the received props applied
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
 * Wraps Radix's CollapsibleContent and adds data-slot="collapsible-content".
 *
 * @param props - Props forwarded to the underlying Radix CollapsibleContent component
 * @returns The rendered CollapsibleContent element with the `data-slot="collapsible-content"` attribute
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