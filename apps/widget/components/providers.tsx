"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import { Provider } from "jotai";
import * as React from "react";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

/**
 * Provides Convex and Jotai contexts to its descendant components.
 *
 * @param children - React nodes to render inside the providers.
 * @returns A React element tree that wraps `children` with ConvexProvider (using the configured client) and a Jotai Provider.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ConvexProvider client={convex}>
      <Provider>{children}</Provider>
    </ConvexProvider>
  );
}