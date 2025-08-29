import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Plus,
  Search,
  Database,
  Calendar,
  MessageSquare,
  MoreHorizontal,
  Edit,
  Trash2,
  Copy,
  Share,
  DatabaseZap,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Context } from "../layout/main-layout";
import { CreateContextDialog } from "./create-context-dialog";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

interface ContextSidebarProps {
  activeContext: Context | null;
  onContextSelect: (context: Context) => void;
}

export function ContextSidebar({
  activeContext,
  onContextSelect,
}: ContextSidebarProps) {
  const [contexts, setContexts] = useState<Context[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all contexts from the backend
  const fetchContexts = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/contexts`);
      if (!response.ok) {
        throw new Error("Failed to fetch contexts");
      }
      const data = await response.json();
      // Map server response to expected Context shape
      type ContextApi = {
        context_id: string;
        created_at: string | Date;
        last_updated: string | Date;
        chunk_count?: number;
        title?: string;
        content?: string;
      };
      const mappedContexts: Context[] = data.map((item: ContextApi) => ({
        id: item.context_id,
        createdAt:
          item.created_at instanceof Date
            ? item.created_at
            : new Date(item.created_at),
        updatedAt:
          item.last_updated instanceof Date
            ? item.last_updated
            : new Date(item.last_updated),
        messageCount: item.chunk_count || 0,
        title: item.title || "",
        content: item.content || "",
      }));
      setContexts(mappedContexts);
      setError(null);
    } catch (err) {
      setError("Failed to load contexts. Please try again.");
      console.error("Error fetching contexts:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch contexts on component mount
  useEffect(() => {
    fetchContexts();
  }, []);

  // Filter contexts based on search query
  const filteredContexts = contexts.filter((context) => {
    const matchesSearch =
      context.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      false ||
      context.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      false;
    return matchesSearch;
  });

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMins = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMins / 60);

    if (diffInMins < 1) {
      return "Just now";
    } else if (diffInMins < 60) {
      return `${diffInMins}m ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return diffInDays === 1 ? "1 day ago" : `${diffInDays} days ago`;
    }
  };

  // Handle creating a new context
  const handleCreateContext = async (
    newContext: Omit<Context, "id" | "createdAt" | "updatedAt" | "messageCount">
  ) => {
    try {
      const contextId = crypto.randomUUID(); // Generate a UUID for the context
      const response = await fetch(`${API_BASE_URL}/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          context_id: contextId,
          text: newContext.content || "",
          title: newContext.title || "",
        }),
      });
      if (!response.ok) {
        throw new Error("Failed to create context");
      }
      const result = await response.json();
      const now = new Date();
      const createdContext: Context = {
        id: contextId,
        createdAt: now,
        updatedAt: now,
        messageCount: result.chunks_added || 0,
        title: newContext.title,
        description: newContext.description,
        tags: newContext.tags,
        content: newContext.content,
      };
      setContexts((prev) => [createdContext, ...prev]);
      setShowCreateDialog(false);
      setError(null);
    } catch (err) {
      setError("Failed to create context. Please try again.");
      console.error("Error creating context:", err);
    }
  };

  // Handle context actions (delete, duplicate, edit, share)
  const handleContextAction = async (
    contextId: string,
    action: "edit" | "delete" | "duplicate" | "share"
  ) => {
    switch (action) {
      case "delete":
        try {
          const response = await fetch(
            `${API_BASE_URL}/contexts/${contextId}`,
            {
              method: "DELETE",
            }
          );
          if (!response.ok) {
            throw new Error("Failed to delete context");
          }
          setContexts((prev) => prev.filter((ctx) => ctx.id !== contextId));
          if (activeContext?.id === contextId) {
            onContextSelect(contexts[0] || null);
          }
          setError(null);
        } catch (err) {
          setError("Failed to delete context. Please try again.");
          console.error("Error deleting context:", err);
        }
        break;
      case "duplicate": {
        const contextToDuplicate = contexts.find((ctx) => ctx.id === contextId);
        if (contextToDuplicate) {
          try {
            const newContextId = crypto.randomUUID();
            const response = await fetch(`${API_BASE_URL}/update`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                context_id: newContextId,
                text: contextToDuplicate.content || "",
              }),
            });
            if (!response.ok) {
              throw new Error("Failed to duplicate context");
            }
            const result = await response.json();
            const now = new Date();
            const duplicatedContext: Context = {
              ...contextToDuplicate,
              id: newContextId,
              title: `${contextToDuplicate.title} (Copy)`,
              createdAt: now,
              updatedAt: now,
              messageCount: result.chunks_added || 0,
            };
            setContexts((prev) => [duplicatedContext, ...prev]);
            setError(null);
          } catch (err) {
            setError("Failed to duplicate context. Please try again.");
            console.error("Error duplicating context:", err);
          }
        }
        break;
      }
      case "share":
        console.log("Share context:", contextId);
        // Implement sharing logic if backend supports it
        break;
      case "edit":
        console.log("Edit context:", contextId);
        // Implement edit logic if backend supports it
        break;
    }
  };
  const sortedContexts = filteredContexts.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  return (
    <div className="flex h-full flex-col border-r bg-card">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-card border-b">
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <DatabaseZap className="h-5 w-5 text-primary" />
              <h1 className="font-semibold">Continue</h1>
            </div>
            <Badge variant="outline" className="text-xs">
              {contexts.length}
            </Badge>
          </div>

          <Button
            className="w-full justify-start"
            onClick={() => setShowCreateDialog(true)}
            disabled={loading}
          >
            <Plus className="mr-2 h-4 w-4" />
            New Context
          </Button>
        </div>

        {/* Search */}
        <div className="px-4 pb-4">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search contexts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
              disabled={loading}
            />
          </div>
        </div>
        <Separator />
      </div>

      {/* Error Display */}
      {error && <div className="p-4 text-sm text-destructive">{error}</div>}

      {/* Loading State */}
      {loading && (
        <div className="p-4 text-center text-muted-foreground">
          Loading contexts...
        </div>
      )}

      {/* Context List */}
      {!loading && (
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {sortedContexts.map((context) => (
              <ContextItem
                key={context.id}
                context={context}
                isActive={activeContext?.id === context.id}
                onSelect={() => onContextSelect(context)}
                onAction={handleContextAction}
                formatDate={formatDate}
              />
            ))}

            {/* Empty State */}
            {filteredContexts.length === 0 && !loading && (
              <div className="text-center py-8 text-muted-foreground">
                <Database className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No contexts found</p>
                {searchQuery && (
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => setSearchQuery("")}
                    className="mt-1"
                  >
                    Clear search
                  </Button>
                )}
              </div>
            )}
          </div>
        </ScrollArea>
      )}

      <CreateContextDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onCreateContext={handleCreateContext}
      />
    </div>
  );
}
interface ContextItemProps {
  context: Context;
  isActive: boolean;
  onSelect: () => void;
  onAction: (
    contextId: string,
    action: "edit" | "delete" | "duplicate" | "share"
  ) => void;
  formatDate: (date: Date) => string;
}

// Helper to truncate strings to a max length
function truncate(str: string, max: number) {
  if (!str) return "";
  return str.length > max ? str.slice(0, max - 1) + "…" : str;
}

function ContextItem({
  context,
  isActive,
  onSelect,
  onAction,
  formatDate,
}: ContextItemProps) {
  return (
    <div
      className={cn(
        "group relative p-3 rounded-lg border cursor-pointer hover:bg-accent transition-colors",
        isActive && "bg-accent border-primary"
      )}
    >
      <div className="flex items-start justify-between" onClick={onSelect}>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-sm truncate mb-1">
            {truncate(context.title || "Untitled Context", 30)}
          </h3>
          {context.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
              {truncate(context.description, 30)}
            </p>
          )}

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <MessageSquare className="h-3 w-3" />
                {context.messageCount || 0}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(context.updatedAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Actions Menu */}
        <div className="opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <MoreHorizontal className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onAction(context.id, "edit")}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAction(context.id, "duplicate")}>
              <Copy className="mr-2 h-4 w-4" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAction(context.id, "share")}>
              <Share className="mr-2 h-4 w-4" />
              Share
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onAction(context.id, "delete")}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
