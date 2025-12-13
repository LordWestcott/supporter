"use client";

import { WidgetView } from "@/modules/widget/ui/views/widget-view";
import { use } from "react";

interface Props {
  searchParams: Promise<{
    o?: string;
  }>;
}

export default function Page({ searchParams }: Props) {
  const { o } = use(searchParams);
  return <WidgetView organizationId={o} />;
}
