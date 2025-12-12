"use client"

import * as AspectRatioPrimitive from "@radix-ui/react-aspect-ratio"

/**
 * Renders Radix UI's AspectRatio Root and injects a `data-slot="aspect-ratio"` attribute.
 *
 * @param props - Props forwarded to `AspectRatioPrimitive.Root`
 * @returns A JSX element of the AspectRatio root with `data-slot="aspect-ratio"` applied
 */
function AspectRatio({
  ...props
}: React.ComponentProps<typeof AspectRatioPrimitive.Root>) {
  return <AspectRatioPrimitive.Root data-slot="aspect-ratio" {...props} />
}

export { AspectRatio }