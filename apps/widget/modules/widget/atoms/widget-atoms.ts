import { atom } from "jotai";
import { WidgetScreen } from "@/modules/widget/types";
import { Id, Doc } from "@workspace/backend/_generated/dataModel";
import { atomWithStorage } from "jotai/utils";
import { CONTACT_SESSION_KEY } from "../constants";

//Basic widget state atom
export const screenAtom = atom<WidgetScreen>("loading");

export const organizationIdAtom = atom<Id<"organizations"> | null>(null);

//Organization-scoped contact session atom
export const contactSessionIdAtomFamily = (
  organizationId: Id<"organizations">
) =>
  atomWithStorage<Id<"widgetContactSessions"> | null>(
    `${CONTACT_SESSION_KEY}_${organizationId}`,
    null
  );

export const errorMessageAtom = atom<string | null>(null);
export const loadingMessageAtom = atom<string | null>(null);
export const conversationIdAtom = atom<Id<"widgetConversations"> | null>(null);

export const widgetSettingsAtom = atom<Doc<"widgetSettings"> | null>(null);
