"use client";

import { WidgetView } from "@/modules/widget/ui/views/widget-view";
import { use } from "react";

interface Props {
  searchParams: Promise<{
    o: string; //TODO handle missing organization id
  }>;
}

/**
 * Renders the page by resolving searchParams and showing WidgetView for the specified organization.
 *
 * @param searchParams - Promise that resolves to an object with property `o`, the organization id
 * @returns The React element containing WidgetView configured with the resolved organization id
 */
export default function Page({ searchParams }: Props) {
  const { o } = use(searchParams);
  return <WidgetView organizationId={o} />;
}