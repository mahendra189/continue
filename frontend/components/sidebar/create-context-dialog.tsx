// components/sidebar/create-context-dialog.tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Context } from "../layout/main-layout";

interface CreateContextDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateContext: (
    context: Omit<Context, "id" | "createdAt" | "updatedAt" | "messageCount">
  ) => Promise<void>;
}

export function CreateContextDialog({
  open,
  onOpenChange,
  onCreateContext,
}: CreateContextDialogProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // In CreateContextDialog component
const handleSubmit = async () => {
  if (!title.trim() || !content.trim()) return;
  
  setLoading(true);
  setError(null);
  
  try {
    const contextData = {
      title: title.trim(),
      content: content.trim(),
      tags: [], // Add an empty array or collect tags from user input if needed
    };
    
    onCreateContext(contextData);
    
    // Reset form
    setTitle("");
    setContent("");
    onOpenChange(false);
  } catch (err: unknown) {
    setError("Failed to create context");
  } finally {
    setLoading(false);
  }
};


  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      handleSubmit();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Context</DialogTitle>
          <DialogDescription>
            Add a new context to your database. This will be available for AI
            conversations.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4" onKeyDown={handleKeyDown}>
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="e.g., React Best Practices"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={loading}
            />
          </div>

          <div>
            <Label htmlFor="content">Context Content</Label>
            <Textarea
              id="content"
              placeholder="Enter the context content that will be used in AI conversations..."
              className="min-h-[200px]"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={loading}
            />
          </div>
          {error && <div className="text-red-500 text-sm">{error}</div>}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!title.trim() || !content.trim() || loading}
          >
            {loading ? "Creating..." : "Create Context"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
