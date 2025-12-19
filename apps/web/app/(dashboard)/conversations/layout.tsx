import { ConversationsLayout } from "@/modules/dashboard/ui/layouts/conversations-layout";

/**
 * Wraps provided children with the ConversationsLayout used by the dashboard conversations route.
 *
 * @param children - React nodes to render inside the ConversationsLayout
 * @returns The ConversationsLayout element containing `children`
 */
export default function Layout({ children }: { children: React.ReactNode }) {
  //Get users currently active organization from clerk.
  return <ConversationsLayout>{children}</ConversationsLayout>;
}