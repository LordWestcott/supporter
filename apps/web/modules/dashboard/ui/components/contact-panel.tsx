"use client";

import { getCountryFlagUrl, getCountryFromTimezone } from "@/lib/country-utils";
import { useOrganization } from "@clerk/nextjs";
import { api } from "@workspace/backend/_generated/api";
import { Id } from "@workspace/backend/_generated/dataModel";
import { Button } from "@workspace/ui/components/button";
import { DicebearAvatar } from "@workspace/ui/components/dicebear-avatar";
import { useQuery } from "convex/react";
import {
  CopyIcon,
  ExternalLinkIcon,
  GlobeIcon,
  InfoIcon,
  MailIcon,
  MonitorIcon,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@workspace/ui/components/accordion";
import bowser from "bowser";
import { cn } from "@workspace/ui/lib/utils";

type InfoItem = {
  label: string;
  value: string | React.ReactNode;
  className?: string;
};

type InfoSection = {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  items: InfoItem[];
};

const UrlWithActions = ({ url }: { url: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy URL:", error);
    }
  };

  return (
    <div className="flex items-center gap-2 min-w-0">
      <span className="text-sm truncate flex-1 min-w-0">{url}</span>
      <div className="flex items-center gap-1 shrink-0">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={handleCopy}
          title={copied ? "Copied!" : "Copy URL"}
        >
          <CopyIcon className={cn("h-3.5 w-3.5", copied && "text-green-500")} />
        </Button>
        <Link
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-500 hover:text-blue-600"
          title="Open in new tab"
        >
          <ExternalLinkIcon className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
};

export const ContactPanel = () => {
  const params = useParams();
  const conversationId = params.conversationId;

  const organization = useOrganization();
  const clerkOrganizationId = organization?.organization?.id;

  const contactSession = useQuery(
    api.private.widget.widgetContactSessions.getOneByConversationId,
    conversationId && clerkOrganizationId
      ? {
          conversationId: conversationId as Id<"widgetConversations">,
          externalOrganizationId: clerkOrganizationId,
        }
      : "skip"
  );

  const countryInfo = useMemo(() => {
    return getCountryFromTimezone(contactSession?.metadata?.timezone ?? "");
  }, [contactSession?.metadata?.timezone]);

  const parseUserAgent = useMemo(() => {
    return (userAgent?: string) => {
      if (!userAgent) {
        return { browser: "Unknown", os: "Unknown", device: "Unknown" };
      }

      const browser = bowser.getParser(userAgent);
      const result = browser.getResult();

      return {
        browser: result.browser.name || "Unknown",
        browserVersion: result.browser.version || "Unknown",
        os: result.os.name || "Unknown",
        osVersion: result.os.version || "Unknown",
        device: result.platform.type || "Unknown",
        deviceVendor: result.platform.vendor || "Unknown",
        deviceModel: result.platform.model || "Unknown",
      };
    };
  }, []);

  const userAgentInfo = useMemo(() => {
    return parseUserAgent(contactSession?.metadata?.userAgent);
  }, [contactSession?.metadata?.userAgent, parseUserAgent]);

  const accordionSections = useMemo<InfoSection[]>(() => {
    if (!contactSession?.metadata) {
      return [];
    }

    return [
      {
        id: "session-info",
        icon: InfoIcon,
        title: "Session Information",
        items: [
          {
            label: "Current URL",
            value: contactSession.metadata.currentUrl && (
              <div className="pl-2 flex items-center">
                <UrlWithActions url={contactSession.metadata.currentUrl} />
              </div>
            ),
          },
          {
            label: "Session Started",
            value: new Date(contactSession._creationTime).toLocaleString(),
          },
        ],
      },
      {
        id: "device-info",
        icon: MonitorIcon,
        title: "Device Information",
        items: [
          {
            label: "Browser",
            value:
              userAgentInfo.browser +
              (userAgentInfo.browserVersion
                ? ` (${userAgentInfo.browserVersion})`
                : "Version Unknown"),
          },
          {
            label: "OS",
            value:
              userAgentInfo.os +
              (userAgentInfo.osVersion
                ? ` (${userAgentInfo.osVersion})`
                : "Version Unknown"),
          },
          {
            label: "Device",
            value:
              userAgentInfo.device +
              (userAgentInfo.deviceModel
                ? ` - ${userAgentInfo.deviceModel}`
                : ""),
            className: "capitalize",
          },
          {
            label: "Screen",
            value:
              contactSession.metadata.screenResolution?.width &&
              contactSession.metadata.screenResolution?.height
                ? `${contactSession.metadata.screenResolution.width}x${contactSession.metadata.screenResolution.height}`
                : "Unknown",
            className: "text-right",
          },
          {
            label: "Viewport",
            value:
              contactSession.metadata.viewportSize?.width &&
              contactSession.metadata.viewportSize?.height
                ? `${contactSession.metadata.viewportSize.width}x${contactSession.metadata.viewportSize.height}`
                : "Unknown",
            className: "text-right",
          },
          {
            label: "Cookies",
            value: contactSession.metadata.cookiesEnabled
              ? "Enabled"
              : "Disabled",
            className: "text-right",
          },
        ],
      },
      {
        id: "location-info",
        icon: GlobeIcon,
        title: "Location and Language",
        items: [
          ...(countryInfo
            ? [
                {
                  label: "Country",
                  value: <span>{countryInfo.name}</span>,
                },
              ]
            : []),
          {
            label: "Language",
            value: contactSession.metadata.language,
          },
          {
            label: "Timezone",
            value: contactSession.metadata.timezone,
          },
        ],
      },
    ];
  }, [contactSession?.metadata, userAgentInfo, countryInfo]);

  if (!contactSession) {
    return null;
  }

  if (!clerkOrganizationId) {
    return null;
  }

  if (!conversationId) {
    return null;
  }

  return (
    <div className="flex h-full w-full flex-col bg-background text-foreground">
      <div className="flex flex-col gap-y-4 p-4">
        <div className="flex items-center gap-x-2">
          <DicebearAvatar
            size={42}
            badgeImageUrl={
              countryInfo?.code
                ? getCountryFlagUrl(countryInfo.code)
                : undefined
            }
            imageUrl=""
            seed={contactSession._id}
          />
          <div className="flex-1 overflow-hidden">
            <div className="flex items-center gap-x-2">
              <h4 className="line-clamp-1 font-bold">{contactSession.name}</h4>
            </div>
            <p className="line-clamp-1 text-muted-foreground text-sm">
              {contactSession.email}
            </p>
          </div>
        </div>
        <Button asChild className="w-full" size="lg">
          <Link href={`mailto:${contactSession.email}`}>
            <MailIcon />
            <span>Send Email</span>
          </Link>
        </Button>
      </div>
      <div>
        {contactSession.metadata && (
          <Accordion
            className="w-full rounded-none border-y"
            type="single"
            collapsible
          >
            {accordionSections.map((section) => {
              return (
                <AccordionItem
                  className="rounded-none outline-none has-focus-visible:z-10 has-focus-visible:border-ring has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
                  key={section.id}
                  value={section.id}
                >
                  <AccordionTrigger className="flex w-full flex-1 items-start justify-between gap-4 rounded-none bg-accent px-5 py-4 text-left font-medium text-sm outline-none transition-all hover:no-underline disabled:ppointer-events-none disabled:opacity-50">
                    <div className="flex items-center gap-4">
                      <section.icon className="size-4 shrink-0" />
                      <span>{section.title}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-5 py-4">
                    <div className="space-y-2 text-sm">
                      {section.items.map((item) => {
                        return (
                          <div
                            className="flex justify-between items-center"
                            key={`${section.id}-${item.label}`}
                          >
                            <span className="text-muted-foreground">
                              {item.label}:
                            </span>
                            <span
                              className={cn(
                                item.className,
                                "min-w-0 flex-1 text-right"
                              )}
                            >
                              {item.value}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        )}
      </div>
    </div>
  );
};
