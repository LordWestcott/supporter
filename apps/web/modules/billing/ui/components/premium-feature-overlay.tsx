"use client";

import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import {
  BookOpenIcon,
  BotIcon,
  GemIcon,
  LucideIcon,
  PaletteIcon,
  UsersIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface Feature {
  icon: LucideIcon;
  label: string;
  description: string;
}

interface PremiumFeatureOverlayProps {
  children: React.ReactNode;
}

const features: Feature[] = [
  {
    icon: BotIcon,
    label: "Enhanced AI Customer Support",
    description:
      "Use AI to answer customer questions and support requests immediately and 24/7.",
  },
  {
    icon: BookOpenIcon,
    label: "Knowledge Base",
    description: "Train AI on your documentation.",
  },
  {
    icon: UsersIcon,
    label: "Team Access",
    description: "Up to 5 team members per organization.",
  },
  {
    icon: PaletteIcon,
    label: "Widget Customization",
    description: "Customize your chat widget appearance and behavior.",
  },
];

export const PremiumFeatureOverlay = ({
  children,
}: PremiumFeatureOverlayProps) => {
  const router = useRouter();
  const handleViewPlansButtonClick = () => router.push("/billing");

  return (
    <div className="relative min-h-screen">
      {/* Blurred background content */}
      <div className="pointer-events-none select-none blur-[2px]">
        {children}
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />

      {/* Upgrade Prompt */}
      <div className="absolute inset-0 z-40 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center">
              <div className="mb-2 inline-flex h-12 w-12 items-center justify-center rounded-full border bg-muted">
                <GemIcon className="size-6 text-muted-foreground" />
              </div>
            </div>
            <CardTitle className="text-xl">Upgrade to Pro</CardTitle>
            <CardDescription>This feature requires a Pro plan.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Features List */}
            <div className="space-y-4">
              {features.map((feat) => {
                return (
                  <div className="flex items-center gap-3" key={feat.label}>
                    <div className="flex size-8 items-center justify-center rounded-lg border bg-muted">
                      <feat.icon className="size-4 text-muted-foreground" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-sm">{feat.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {feat.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <Button
              className="w-full"
              onClick={handleViewPlansButtonClick}
              size="lg"
            >
              View Plans
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
