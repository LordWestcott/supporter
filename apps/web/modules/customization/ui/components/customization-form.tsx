import { useOrganization } from "@clerk/nextjs";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@workspace/backend/_generated/api";
import { Doc } from "@workspace/backend/_generated/dataModel";
import { useMutation } from "convex/react";
import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import z from "zod";
import { Separator } from "@workspace/ui/components/separator";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
} from "@workspace/ui/components/form";
import { Textarea } from "@workspace/ui/components/textarea";
import { Input } from "@workspace/ui/components/input";
import { Button } from "@workspace/ui/components/button";
import { PlusIcon, XIcon } from "lucide-react";

export const widgetSettingsSchema = z.object({
  greetMessage: z.string().min(1, { message: "Greet message is required" }),
  defaultSuggestions: z.array(z.string()).optional(),
});

// Form schema where defaultSuggestions is always an array (not optional)
const formSchema = z.object({
  greetMessage: z.string().min(1, { message: "Greet message is required" }),
  defaultSuggestions: z.array(z.string()),
});

type WidgetSettings = Doc<"widgetSettings">;
type FormSchema = z.infer<typeof formSchema>;

interface CustomizationFormProps {
  initialData?: WidgetSettings;
}

export const CustomizationForm = ({ initialData }: CustomizationFormProps) => {
  const upsertWidgetSettings = useMutation(
    api.private.widget.widgetSettings.upsert
  );
  const clerkOrg = useOrganization();
  const clerkOrgId = clerkOrg?.organization?.id ?? "";

  const form = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      greetMessage:
        initialData?.greetMessage ?? "Hello! How can I help you today?",
      defaultSuggestions: initialData?.defaultSuggestions ?? [],
    },
  });

  const suggestions = form.watch("defaultSuggestions");

  // Maintain stable IDs for each suggestion to prevent focus loss
  const [suggestionIds, setSuggestionIds] = useState<string[]>(() =>
    suggestions.map((_, i) => `suggestion-${i}-${Date.now()}-${Math.random()}`)
  );

  // Sync IDs when suggestions array length changes
  useEffect(() => {
    if (suggestions.length > suggestionIds.length) {
      // New suggestion added
      setSuggestionIds((prev) => [
        ...prev,
        `suggestion-${Date.now()}-${Math.random()}`,
      ]);
    } else if (suggestions.length < suggestionIds.length) {
      // Suggestion removed - remove corresponding ID
      setSuggestionIds((prev) => prev.slice(0, suggestions.length));
    }
  }, [suggestions.length, suggestionIds.length]);

  const addSuggestion = () => {
    const current = form.getValues("defaultSuggestions");
    form.setValue("defaultSuggestions", [...current, ""], {
      shouldValidate: true,
    });
  };

  const removeSuggestion = (index: number) => {
    const current = form.getValues("defaultSuggestions");
    form.setValue(
      "defaultSuggestions",
      current.filter((_, i) => i !== index),
      { shouldValidate: true }
    );
  };

  const onSubmit = async (values: FormSchema) => {
    try {
      await upsertWidgetSettings({
        externalOrganizationId: clerkOrgId,
        updateData: {
          greetMessage: values.greetMessage,
          defaultSuggestions:
            values.defaultSuggestions.length > 0
              ? values.defaultSuggestions
              : undefined,
        },
      });
      //TODO: implement toast.
      //toast.success("Settings saved successfully");
    } catch (error) {
      console.error(error);
      //TODO: implement toast.
      //toast.error("Something went wrong while saving your settings.");
    }
  };

  return (
    <Form {...form}>
      <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>General Chat Settings</CardTitle>
            <CardDescription>
              Configure basic chat widget behaviour and messages.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="greetMessage"
              render={({ field }) => {
                return (
                  <FormItem>
                    <FormLabel>Greet Message</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Welcome message shown when chat opens"
                        rows={3}
                      />
                    </FormControl>
                    <FormDescription>
                      The first message customers see when they open the chat.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />

            <Separator />

            <div className="space-y-4">
              <div>
                <h3 className="mb-2 text-sm font-medium">
                  Default Suggestions
                </h3>
                <p className="mb-4 text-muted-foreground text-sm">
                  Quick reply suggestions shown to customers to help guide the
                  conversation. These are optional.
                </p>
              </div>
              <div className="space-y-3">
                {suggestions.map((suggestion, index) => (
                  <FormField
                    key={suggestionIds[index]}
                    control={form.control}
                    name={`defaultSuggestions.${index}`}
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex gap-2">
                          <FormControl className="flex-1">
                            <Input
                              {...field}
                              placeholder="Enter suggestion text..."
                            />
                          </FormControl>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeSuggestion(index)}
                            className="shrink-0"
                          >
                            <XIcon className="h-4 w-4" />
                            <span className="sr-only">Remove suggestion</span>
                          </Button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addSuggestion}
                  className="w-full"
                >
                  <PlusIcon className="mr-2 h-4 w-4" />
                  Add Suggestion
                </Button>
                {suggestions.length === 0 && (
                  <p className="text-muted-foreground text-sm text-center py-4">
                    No suggestions added. Click "Add Suggestion" to add one.
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="flex justify-end">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            Save Settings
          </Button>
        </div>
      </form>
    </Form>
  );
};
