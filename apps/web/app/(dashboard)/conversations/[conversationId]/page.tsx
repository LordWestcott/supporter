import { ConversationIdView } from "@/modules/dashboard/ui/views/conversation-id-view";

const ConversationPage = async ({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) => {
  const { conversationId } = await params;
  return <ConversationIdView conversationId={conversationId} />;
};

export default ConversationPage;
