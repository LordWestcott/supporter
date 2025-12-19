"use client";

import { ChevronRightIcon, MessageSquareTextIcon } from "lucide-react";
import { WidgetHeader } from "../components/widget-header";
import { Button } from "@workspace/ui/components/button";
import {
  contactSessionIdAtomFamily,
  conversationIdAtom,
  errorMessageAtom,
  organizationIdAtom,
  screenAtom,
} from "../../atoms/widget-atoms";
import { useAtomValue, useSetAtom } from "jotai";
import { Id } from "@workspace/backend/_generated/dataModel";
import { useMutation } from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import { useMemo, useState } from "react";
import { WidgetFooter } from "../components/widget-footer";

export const WidgetSelectionScreen = () => {
  const setScreen = useSetAtom(screenAtom);
  const setErrorMessage = useSetAtom(errorMessageAtom);
  const setConversationId = useSetAtom(conversationIdAtom);

  const organizationId = useAtomValue(organizationIdAtom);
  const widgetContactSessionIdAtom = useMemo(
    () =>
      contactSessionIdAtomFamily(
        (organizationId as Id<"organizations">) || ("" as Id<"organizations">)
      ),
    [organizationId]
  );
  const widgetContactSessionId = useAtomValue(widgetContactSessionIdAtom);

  const [isPending, setIsPending] = useState(false);

  const createWidgetConversation = useMutation(
    api.public.widget.widgetConversations.create
  );

  const handleNewChat = async () => {
    if (!organizationId) {
      setScreen("error");
      setErrorMessage("Missing organization ID");
      return;
    }

    if (!widgetContactSessionId) {
      setScreen("auth");
      return;
    }

    setIsPending(true);
    try {
      const newConversationId = await createWidgetConversation({
        organizationId: organizationId as Id<"organizations">,
        widgetContactSessionId:
          widgetContactSessionId as Id<"widgetContactSessions">,
      });

      setConversationId(newConversationId);
      setScreen("chat");
    } catch (error) {
      console.error(error);
      setScreen("auth");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <>
      <WidgetHeader>
        <div className="flex flex-col justify-between gap-y-2 px-2 py-6 font-semibold">
          <p className="text-3xl">Hi there! 👋</p>
          <p className="text-lg">Let&apos;s get you started</p>
        </div>
      </WidgetHeader>
      <div className="flex flex-1 flex-col gap-y-4 p-4 overflow-y-auto">
        <Button
          className="h-16 w-full justify-between"
          variant="outline"
          onClick={handleNewChat}
          disabled={isPending}
        >
          <div className="flex items-center gap-x-2">
            <MessageSquareTextIcon className="size-4" />
            <span>Talk with an agent</span>
          </div>
          <ChevronRightIcon />
        </Button>
      </div>
      <WidgetFooter />
    </>
  );
};
