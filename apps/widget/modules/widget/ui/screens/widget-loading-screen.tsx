"use client";

import { useAtomValue, useSetAtom } from "jotai";
import {
  contactSessionIdAtomFamily,
  errorMessageAtom,
  loadingMessageAtom,
  organizationIdAtom,
  screenAtom,
  widgetSettingsAtom,
} from "@/modules/widget/atoms/widget-atoms";
import { WidgetHeader } from "../components/widget-header";
import { Loader2Icon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { api } from "@workspace/backend/_generated/api";
import { useAction, useMutation, useQuery } from "convex/react";
import { Id } from "@workspace/backend/_generated/dataModel";

type InitStep =
  | "organization"
  | "session"
  | "settings"
  //| "vapi"
  | "done";

export const WidgetLoadingScreen = ({
  organizationId,
}: {
  organizationId: string | null;
}) => {
  const [step, setStep] = useState<InitStep>("organization");
  const [sessionValid, setSessionValid] = useState<boolean>(false);
  const setErrorMessage = useSetAtom(errorMessageAtom);
  const setScreen = useSetAtom(screenAtom);
  const loadingMessage = useAtomValue(loadingMessageAtom);
  const setLoadingMessage = useSetAtom(loadingMessageAtom);
  const setOrganizationId = useSetAtom(organizationIdAtom);
  const setWidgetSettings = useSetAtom(widgetSettingsAtom);

  const contactSessionIdAtom = useMemo(
    () =>
      contactSessionIdAtomFamily(
        (organizationId as Id<"organizations">) || ("" as Id<"organizations">)
      ),
    [organizationId]
  );
  const widgetContactSessionId = useAtomValue(contactSessionIdAtom);

  const validateOrganization = useAction(api.public.organizations.validateOne);

  // 1. Validate Organization.
  useEffect(() => {
    if (step !== "organization") return;

    setLoadingMessage("Finding Organization...");

    if (!organizationId) {
      setErrorMessage("Organization ID is required");
      setScreen("error");
      return;
    }

    setLoadingMessage("Verifying organization...");

    validateOrganization({
      organizationId: organizationId as Id<"organizations">,
    })
      .then((result) => {
        if (result.valid) {
          setOrganizationId(result.organization._id);
          setStep("session");
        } else {
          setErrorMessage(result.reason);
          setScreen("error");
        }
      })
      .catch(() => {
        setErrorMessage("Unable to verify organization");
        setScreen("error");
      });
  }, [
    organizationId,
    step,
    setErrorMessage,
    setScreen,
    validateOrganization,
    setLoadingMessage,
    setOrganizationId,
  ]);

  //2. Validate Session (if exists)
  const validateWidgetContactSession = useMutation(
    api.public.widget.widgetContactSessions.validateContactSession
  );
  useEffect(() => {
    if (step !== "session") return;

    setLoadingMessage("Finding Session...");

    if (!widgetContactSessionId) {
      setSessionValid(false);
      setStep("settings");
      return;
    }

    setLoadingMessage("Verifying session...");

    validateWidgetContactSession({
      widgetContactSessionId:
        widgetContactSessionId as Id<"widgetContactSessions">,
    })
      .then((result) => {
        setSessionValid(result.valid);
        setStep("settings");
      })
      .catch(() => {
        setSessionValid(false);
        setStep("settings");
      });
  }, [
    step,
    widgetContactSessionId,
    validateWidgetContactSession,
    setLoadingMessage,
    setSessionValid,
    setStep,
  ]);

  //Step 4. Load Widget Settings
  const widgetSettings = useQuery(
    api.public.widget.widgetSettings.getByOrganizationId,
    organizationId && organizationId !== ""
      ? { organizationId: organizationId as Id<"organizations"> }
      : "skip"
  );
  useEffect(() => {
    if (step !== "settings") {
      return;
    }

    setLoadingMessage("Loading Widget Settings...");

    if (widgetSettings !== undefined && organizationId) {
      setWidgetSettings(widgetSettings);
      setStep("done");
    }
  }, [step, widgetSettings, setWidgetSettings, setLoadingMessage]);

  //4. Handle done step.
  useEffect(() => {
    if (step !== "done") return;

    const hasValidSession = widgetContactSessionId && sessionValid;
    setScreen(hasValidSession ? "selection" : "auth");
  }, [step, setScreen, widgetContactSessionId, sessionValid]);

  return (
    <>
      <WidgetHeader>
        <div className="flex flex-col justify-between gap-y-2 px-2 py-6 font-semibold">
          <p className="text-3xl">Hi there! 👋</p>
          <p className="text-lg">Let&apos;s get you started</p>
        </div>
      </WidgetHeader>
      <div className="flex flex-1 flex-col items-center justify-center gap-y-4 p-4 text-muted-foreground">
        <Loader2Icon className={"animate-spin"} />
        <p className="text-sm">{loadingMessage || "Loading..."}</p>
      </div>
    </>
  );
};
