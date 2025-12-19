import { ConversationsLayout } from "@/modules/dashboard/ui/layouts/conversations-layout";

/**
 * Layout wrapper for dashboard conversations routes.
 *
 * @param children - Content to render inside the conversations layout
 * @returns A React element that renders `children` within the ConversationsLayout
 */
export default function Layout({ children }: { children: React.ReactNode }) {
  //Get users currently active organization from clerk.
  return <ConversationsLayout>{children}</ConversationsLayout>;
}