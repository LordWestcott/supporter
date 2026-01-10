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
import { useAction, useQuery } from "convex/react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { PlusIcon } from "lucide-react";

const formSchema = z.object({
  categoryId: z.string().min(1, { message: "Category is required" }),
  filename: z
    .string()
    .optional()
    .refine(
      (val) => {
        // If no filename is provided, it's valid (will use file.name)
        if (!val || val === "") return true;
        // If filename is provided, it must have an extension
        const lastDotIndex = val.lastIndexOf(".");
        return (
          lastDotIndex > 0 &&
          lastDotIndex < val.length - 1 &&
          val.substring(lastDotIndex + 1).length > 0
        );
      },
      {
        message: "Filename must include a file extension (e.g., .txt, .pdf)",
      }
    ),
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
  const addCategory = useAction(api.private.files.categories.addCategory);
  const categories = useQuery(
    api.private.files.categories.listCategories,
    clerkOrgId ? { externalOrganizationId: clerkOrgId } : "skip"
  );
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      categoryId: "",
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
      // Trigger validation after file is dropped
      form.trigger();
    }
  };

  const handleCancelClick = () => {
    setUploadedFiles([]);
    setIsCreatingCategory(false);
    setNewCategoryName("");
    form.reset();
    onOpenChange(false);
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim() || !clerkOrgId) return;

    try {
      const categoryId = await addCategory({
        name: newCategoryName.trim(),
        externalOrganizationId: clerkOrgId,
      });
      form.setValue("categoryId", categoryId, { shouldValidate: true });
      setIsCreatingCategory(false);
      setNewCategoryName("");
    } catch (error) {
      console.error("Error creating category: ", error);
    }
  };

  const handleCategorySelect = (value: string) => {
    if (value === "__create_new__") {
      setIsCreatingCategory(true);
    } else {
      form.setValue("categoryId", value, { shouldValidate: true });
      setIsCreatingCategory(false);
    }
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
        categoryId: values.categoryId as any, // Type assertion needed for Convex ID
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
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    {isCreatingCategory ? (
                      <div className="flex gap-2">
                        <Input
                          className="w-full"
                          placeholder="Enter category name"
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleCreateCategory();
                            } else if (e.key === "Escape") {
                              setIsCreatingCategory(false);
                              setNewCategoryName("");
                            }
                          }}
                          autoFocus
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={handleCreateCategory}
                          disabled={!newCategoryName.trim()}
                        >
                          <PlusIcon className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setIsCreatingCategory(false);
                            setNewCategoryName("");
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Select
                        value={
                          field.value && field.value !== ""
                            ? field.value
                            : undefined
                        }
                        onValueChange={handleCategorySelect}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select or create a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories && categories.length > 0
                            ? categories.map((category) => (
                                <SelectItem
                                  key={category._id}
                                  value={category._id}
                                >
                                  {category.name}
                                </SelectItem>
                              ))
                            : null}
                          <SelectItem value="__create_new__">
                            <div className="flex items-center gap-2">
                              <PlusIcon className="h-4 w-4" />
                              Create new category
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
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
