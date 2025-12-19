import { ConversationsLayout } from "@/modules/dashboard/ui/layouts/conversations-layout";

export default function Layout({ children }: { children: React.ReactNode }) {
  //Get users currently active organization from clerk.
  return <ConversationsLayout>{children}</ConversationsLayout>;
}
