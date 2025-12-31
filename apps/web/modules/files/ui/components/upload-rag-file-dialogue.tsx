"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@workspace/ui/components/dialog";
import { Input } from "@workspace/ui/components/input";
import { Button } from "@workspace/ui/components/button";
import { useAction } from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import { useState } from "react";
import {
  Dropzone,
  DropzoneContent,
  DropzoneEmptyState,
} from "@workspace/ui/components/dropzone";
import { useOrganization } from "@clerk/nextjs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@workspace/ui/components/form";

const formSchema = z.object({
  category: z.string().min(1, { message: "Category is required" }),
  filename: z.string().optional(),
});

interface UploadDialogueProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFileUploaded?: () => void;
}

export const UploadRAGFileDialogue = ({
  open,
  onOpenChange,
  onFileUploaded,
}: UploadDialogueProps) => {
  const clerkOrg = useOrganization();
  const clerkOrgId = clerkOrg?.organization?.id ?? "";
  const addRAGFile = useAction(api.private.files.ragfiles.addRAGFile);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      category: "",
      filename: "",
    },
  });

  const handleFileDrop = (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setUploadedFiles([file]);
      if (!form.getValues("filename")) {
        form.setValue("filename", file.name);
      }
    }
  };

  const handleCancelClick = () => {
    setUploadedFiles([]);
    form.reset();
    onOpenChange(false);
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    const blob = uploadedFiles[0];
    if (!blob) return;
    if (!clerkOrgId) {
      return; //TODO: handle this better.
    }

    try {
      const filename = values.filename || blob.name;
      await addRAGFile({
        bytes: await blob.arrayBuffer(),
        filename,
        mimeType: blob.type,
        externalOrganizationId: clerkOrgId,
        category: values.category,
      });

      onFileUploaded?.();
      handleCancelClick();
    } catch (error) {
      console.error("Error uploading file: ", error);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Upload Document</DialogTitle>
          <DialogDescription>
            Upload documents to your knowledge base for AI-powered search and
            retrieval.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <Input
                      className="w-full"
                      placeholder="e.g. Documentation, Support, Product, etc."
                      type="text"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="filename"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    File Name{" "}
                    <span className="text-muted-foreground text-xs">
                      (optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      className="w-full"
                      placeholder="Override the default file name"
                      type="text"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Dropzone
              accept={{
                "application/pdf": [".pdf"],
                "text/csv": [".csv"],
                "text/plain": [".txt"],
                "text/html": [".html"],
                "text/xml": [".xml"],
                "text/json": [".json"],
                "text/markdown": [".md"],
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
                  [".docx"],
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
                  [".xlsx"],
                "application/vnd.openxmlformats-officedocument.presentationml.presentation":
                  [".pptx"],
                "application/vnd.ms-excel": [".xls"],
                "application/vnd.ms-powerpoint": [".ppt"],
                "application/vnd.ms-word": [".doc"],
                "application/vnd.ms-excel.template": [".xlt"],
                "application/vnd.ms-powerpoint.template": [".pot"],
                "image/jpeg": [".jpg", ".jpeg"],
                "image/png": [".png"],
                "image/gif": [".gif"],
                "image/webp": [".webp"],
              }}
              disabled={form.formState.isSubmitting}
              maxFiles={1}
              onDrop={handleFileDrop}
              src={uploadedFiles}
            >
              <DropzoneEmptyState />
              <DropzoneContent />
            </Dropzone>
            <DialogFooter>
              <Button
                disabled={form.formState.isSubmitting}
                type="button"
                variant="outline"
                onClick={handleCancelClick}
              >
                Cancel
              </Button>
              <Button
                disabled={
                  uploadedFiles.length === 0 ||
                  form.formState.isSubmitting ||
                  !form.formState.isValid
                }
                type="submit"
              >
                {form.formState.isSubmitting ? "Uploading..." : "Upload"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
