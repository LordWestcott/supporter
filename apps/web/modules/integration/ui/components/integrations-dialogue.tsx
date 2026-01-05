import { Button } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { CopyIcon } from "lucide-react";
import Image from "next/image";
import { INTEGRATIONS } from "../../constants";
import { IntegrationId, InterationStep } from "../../types";

interface IntegrationsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  integrationId: IntegrationId | null;
  organizationId: string;
}

export const IntegrationsDialog = ({
  open,
  onOpenChange,
  integrationId,
  organizationId,
}: IntegrationsDialogProps) => {
  const integration = integrationId
    ? INTEGRATIONS.find((int) => int.id === integrationId)
    : undefined;

  const handleCopySnippet = async (snippet: string) => {
    if (!snippet) {
      return;
    }
    try {
      await navigator.clipboard.writeText(snippet);
      //TODO: toast.success("Snippet copied to clipboard");
    } catch (error) {
      //TODO: toast.error("Failed to copy snippet");
      console.error("Failed to copy snippet", error);
    }
  };

  if (!integration?.steps || integration.steps.length === 0) {
    return null;
  }

  const formattedSnippet = (snippet: string) => {
    return snippet.replace("{{ORGANIZATION_ID}}", organizationId);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Integrate with {integration.title}</DialogTitle>
          <DialogDescription>
            Follow these instructions to integrate the chat widget with your
            application using {integration.title}.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          {integration.steps.map((step: InterationStep, index: number) => {
            const stepKey = `${integration.id}-step-${index}-${step.title}`;
            return (
              <div key={stepKey} className="space-y-2">
                <div className="rounded-md background-accent p-2 text-sm font-medium">
                  {step.title}
                </div>
                {step.type === "snippet" && step.snippet && (
                  <div className="group relative">
                    <pre className="max-h-[300px] overflow-x-auto overflow-y-auto whitespace-pre-wrap break-all rounded-md bg-foreground p-2 font-mono text-secondary text-sm">
                      {formattedSnippet(step.snippet)}
                    </pre>
                    <Button
                      className="absolute top-4 right-6 size-6 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={() => {
                        if (step.snippet) {
                          handleCopySnippet(formattedSnippet(step.snippet));
                        }
                      }}
                    >
                      <CopyIcon className="size-3" />
                    </Button>
                  </div>
                )}
                {step.type === "text" && step.text && (
                  <p className="text-muted-foreground text-sm">{step.text}</p>
                )}
                {step.type === "image" && step.image && (
                  <div className="relative h-64 w-full rounded-md border overflow-hidden">
                    <Image
                      src={step.image}
                      alt={step.title}
                      fill
                      className="object-contain"
                    />
                  </div>
                )}
                {step.description && (
                  <p className="text-muted-foreground text-sm">
                    {step.description}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
};
