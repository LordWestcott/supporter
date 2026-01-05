"use client";

import { useOrganization } from "@clerk/nextjs";
import { api } from "@workspace/backend/_generated/api";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Separator } from "@workspace/ui/components/separator";
import { useQuery } from "convex/react";
import { CopyIcon } from "lucide-react";
import Image from "next/image";
import { INTEGRATIONS } from "../../constants";
import { IntegrationsDialog } from "../components/integrations-dialogue";
import { useState } from "react";
import { IntegrationId } from "../../types";

export const IntegrationsView = () => {
  const clerkOrg = useOrganization();
  const clerkOrgId = clerkOrg?.organization?.id ?? "";

  const [open, setOpen] = useState(false);
  const [selectedIntegrationId, setSelectedIntegrationId] =
    useState<IntegrationId | null>(null);

  const organizationId = useQuery(
    api.system.clerk_driven.organizations.getIDByExternalID,
    clerkOrgId ? { externalId: clerkOrgId } : "skip"
  );

  const handleCopyOrganizationId = async () => {
    if (!organizationId) {
      return;
    }
    try {
      await navigator.clipboard.writeText(organizationId);
      //TODO: toast.success("Organization ID copied to clipboard");
    } catch (error) {
      console.error("Failed to copy organization ID", error);
      //TODO: toast.error("Failed to copy organization ID");
    }
  };

  const handleCopyIntegrationCode = (integrationId: IntegrationId) => {
    setSelectedIntegrationId(integrationId);
    setOpen(true);
  };

  return (
    <>
      <IntegrationsDialog
        organizationId={organizationId ?? ""}
        open={open}
        onOpenChange={setOpen}
        integrationId={selectedIntegrationId}
      />
      <div className="flex min-h-screen flex-col bg-muted p-8">
        <div className="mx-auto w-full max-w-screen-md">
          <div className="space-y-2">
            <h1 className="text-2xl md:text-4xl">Integrations</h1>
            <p className="text-muted-foreground">
              Connect the chat widget to your applications and services.
            </p>
          </div>
          <div className="mt-8 space-y-6">
            <div className="flex items-center gap-4">
              <Label className="w-34" htmlFor="organization-id">
                Organization ID
              </Label>
              <Input
                className="flex-1 bg-background font-mono text-sm text-muted-foreground"
                id="organization-id"
                disabled
                readOnly
                value={organizationId ?? ""}
              />
              <Button
                className="gap-2"
                onClick={handleCopyOrganizationId}
                disabled={!organizationId}
              >
                <CopyIcon className="size-4" />
                Copy
              </Button>
            </div>
          </div>
          <Separator className="my-8" />
          <div className="space-y-6">
            <div className="space-y-1">
              <Label className="text-lg">Integrations</Label>
              <p className="text-muted-foreground text-sm">
                Add the following code to your application to enable the chat
                widget.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {INTEGRATIONS.map((integration) => (
                <button
                  key={integration.id}
                  className="flex items-center gap-4 rounded-lg border bg-background p-4 hover:bg-accent"
                  onClick={() => handleCopyIntegrationCode(integration.id)}
                  type="button"
                >
                  <Image
                    alt={integration.title}
                    src={integration.icon}
                    width={32}
                    height={32}
                  />
                  <p className="text-sm font-medium">{integration.title}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
