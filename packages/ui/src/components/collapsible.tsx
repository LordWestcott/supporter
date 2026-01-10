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
 * Renders a Radix CollapsibleTrigger element and forwards all received props to it.
 *
 * @param props - Props to pass through to the underlying Radix CollapsibleTrigger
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
 * Render a Radix CollapsibleContent element with a `data-slot="collapsible-content"` attribute while forwarding all received props.
 *
 * @param props - Props to pass through to the underlying CollapsibleContent primitive
 * @returns The rendered CollapsibleContent React element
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