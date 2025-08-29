// components/context-chat/context-chat-area.tsx
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  MessageSquare,
  RefreshCw,
  Database,
  ArrowRight,
  Upload,
  Copy,
  CheckCircle2,
} from "lucide-react";
import { Context } from "../layout/main-layout";
import { EmptyContextState } from "./empty-context-state";
// Add these imports at the top of context-chat-area.tsx
import { FollowupMessage } from "./followup-message";
import { FollowupInput } from "./followup-input";

interface Message {
  id: string;
  content: string;
  role: "user" | "assistant" | "context";
  timestamp: Date;
}

interface ContextChatAreaProps {
  context: Context | null;
  onContextUpdate: (context: Context) => void;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export function ContextChatArea({
  context,
  onContextUpdate,
}: ContextChatAreaProps) {
  const [activeTab, setActiveTab] = useState("update");

  // Update tab states
  const [updateContent, setUpdateContent] = useState("");
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  // Continue tab states - SIMPLIFIED
  const [continuePrompt, setContinuePrompt] = useState("");
  const [continueLoading, setContinueLoading] = useState(false);
  const [continueInput, setContinueInput] = useState("");
  const [copied, setCopied] = useState(false);

  // Followup tab states
  const [followupMessages, setFollowupMessages] = useState<Message[]>([]);
  const [followupLoading, setFollowupLoading] = useState(false);
  const followupScrollRef = useRef<HTMLDivElement>(
    null
  ) as React.RefObject<HTMLDivElement>;

  // Auto scroll to bottom for followup chat
  const scrollToBottom = (ref: React.RefObject<HTMLDivElement>) => {
    if (ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom(followupScrollRef);
  }, [followupMessages]);

  // Initialize content when context changes
  useEffect(() => {
    if (context) {
      setUpdateContent(context.content || "");
      setContinuePrompt(""); // Clear previous prompt
      setFollowupMessages([
        {
          id: "followup-intro",
          content: `Ready to chat and follow up on: ${context.title}`,
          role: "context",
          timestamp: new Date(),
        },
      ]);
      setUpdateSuccess(false);
      setCopied(false);
    }
  }, [context?.id]);

  // Handle Update Content
  const handleUpdate = async () => {
    if (!context || !updateContent.trim()) return;

    setUpdateLoading(true);
    setUpdateSuccess(false);

    try {
      const response = await fetch(API_BASE_URL + "/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          context_id: context.id,
          text: updateContent.trim(),
          title: context.title,
        }),
      });

      if (response.ok) {
        const result = await response.json();

        // Update context
        const updatedContext: Context = {
          ...context,
          content: updateContent.trim(),
          updatedAt: new Date(),
        };
        onContextUpdate(updatedContext);
        setUpdateContent("");
        setUpdateSuccess(true);
        setTimeout(() => setUpdateSuccess(false), 3000);
      } else {
        throw new Error("Failed to update context");
      }
    } catch (error) {
      console.error("Update error:", error);
      alert(
        "Failed to update context. Please check if the backend is running."
      );
    } finally {
      setUpdateLoading(false);
    }
  };

  // Handle Continue Prompt Generation - SIMPLIFIED
  const handleGenerateContinue = async () => {
    if (!context || !continueInput.trim()) return;

    setContinueLoading(true);

    try {
      const response = await fetch(API_BASE_URL+"/continue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          context_id: context.id,
          prompt: continueInput.trim(),
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setContinuePrompt(result.augmented_prompt);
        setContinueInput(""); // Clear the input
      } else {
        throw new Error("Failed to generate continue prompt");
      }
    } catch (error) {
      console.error("Continue error:", error);
      alert(
        "Failed to generate continue prompt. Please check if the backend is running."
      );
    } finally {
      setContinueLoading(false);
    }
  };

  // Handle Copy Continue Prompt
  const handleCopyContinue = async () => {
    if (!continuePrompt) return;

    try {
      await navigator.clipboard.writeText(continuePrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  // Handle Followup Messages
  const handleFollowupMessage = async (prompt: string, model: string) => {
    if (!context) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: prompt,
      role: "user",
      timestamp: new Date(),
    };

    setFollowupMessages((prev) => [...prev, userMessage]);
    setFollowupLoading(true);

    try {
      const response = await fetch(API_BASE_URL+"/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          context_id: context.id,
          prompt: prompt,
          model: model,
          history: followupMessages
            .filter((msg) => msg.role !== "context")
            .map((msg) => ({
              role: msg.role,
              content: msg.content,
            })),
        }),
      });

      if (response.ok) {
        const result = await response.json();
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: result.response,
          role: "assistant",
          timestamp: new Date(),
        };
        setFollowupMessages((prev) => [...prev, aiMessage]);

        // Update context message count
        onContextUpdate({
          ...context,
          messageCount: context.messageCount + 1,
          updatedAt: new Date(),
        });
      } else {
        throw new Error("Failed to get response");
      }
    } catch (error) {
      console.error("Followup error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content:
          "Sorry, I encountered an error. Please check if the backend is running.",
        role: "assistant",
        timestamp: new Date(),
      };
      setFollowupMessages((prev) => [...prev, errorMessage]);
    } finally {
      setFollowupLoading(false);
    }
  };

  if (!context) {
    return <EmptyContextState />;
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Context Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="p-4">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <Database className="h-5 w-5 text-primary" />
                <h1 className="text-xl font-semibold truncate">
                  {context.title}
                </h1>
                <Badge variant="secondary">Active</Badge>
              </div>
              {context.description && (
                <p className="text-muted-foreground text-sm mb-3">
                  {context.description}
                </p>
              )}

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MessageSquare className="h-4 w-4" />
                  {context.messageCount} conversations
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex-1 flex flex-col"
      >
        <div className="border-b px-4 py-2">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="update" className="flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Update
            </TabsTrigger>
            <TabsTrigger value="continue" className="flex items-center gap-2">
              <ArrowRight className="h-4 w-4" />
              Continue
            </TabsTrigger>
            <TabsTrigger value="followup" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Followup
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Update Tab */}
        <TabsContent value="update" className="flex-1 flex flex-col m-0">
          <div className="flex-1 p-6">
            <div className="max-w-4xl mx-auto space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">
                    Update Context Content
                  </h3>
                  {updateSuccess && (
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle2 className="h-4 w-4" />
                      <span className="text-sm">Updated successfully!</span>
                    </div>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Modify your context content below. This will update the
                  knowledge base with new information.
                </p>
              </div>

              <Textarea
                value={updateContent}
                onChange={(e) => setUpdateContent(e.target.value)}
                placeholder="Enter your updated context content here..."
                className="max-h-[300px] text-sm"
              />

              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  {updateContent.length} characters
                </p>
                <Button
                  onClick={handleUpdate}
                  disabled={
                    updateLoading ||
                    !updateContent.trim() ||
                    updateContent === context.content
                  }
                  className="min-w-32"
                >
                  {updateLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Update Context
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Continue Tab - SIMPLIFIED */}
        <TabsContent value="continue" className="flex-1 flex flex-col m-0">
          <div className="flex-1 p-6">
            <div className="max-w-4xl mx-auto h-full flex flex-col gap-4">
              {/* Generated Prompt Display */}
              <Card className="flex-1">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <ArrowRight className="h-5 w-5" />
                      Generated Continue Prompt
                    </CardTitle>
                    {continuePrompt && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopyContinue}
                        className="flex items-center gap-2"
                      >
                        {copied ? (
                          <>
                            <CheckCircle2 className="h-4 w-4" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            Copy
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={continuePrompt}
                    readOnly
                    placeholder="Generated prompt will appear here... Use the input below to request a continue prompt."
                    className="min-h-[250px] max-h-[250px] text-sm resize-none"
                  />
                  {continuePrompt && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Copy this prompt and paste it into ChatGPT, Claude, or any
                      other AI tool to continue your conversation.
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Input for requesting new prompts */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <input
                        type="text"
                        value={continueInput}
                        onChange={(e) => setContinueInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleGenerateContinue();
                          }
                        }}
                        placeholder="What would you like to continue with..."
                        disabled={continueLoading}
                        className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                      />
                    </div>
                    <Button
                      onClick={handleGenerateContinue}
                      disabled={continueLoading || !continueInput.trim()}
                      className="min-w-24"
                    >
                      {continueLoading ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <ArrowRight className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Enter your question or topic to generate a continue prompt
                    with relevant context
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Followup Tab - Same as before */}

        {/* Followup Tab - Pure shadcn Components */}
        <TabsContent value="followup" className="flex-1 flex flex-col m-0 p-0">
          <div className="flex-1 flex flex-col">
            {/* Messages Area */}
            <ScrollArea className=" h-[400px]" ref={followupScrollRef}>
              <div className="flex flex-col">
                {followupMessages.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center p-8 min-h-[400px]">
                    <Card className="w-full max-w-md">
                      <CardContent className="pt-6">
                        <div className="text-center space-y-4">
                          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                            <MessageSquare className="w-8 h-8 text-primary" />
                          </div>
                          <div className="space-y-2">
                            <h3 className="text-lg font-semibold">
                              How can I help you today?
                            </h3>
                            <p className="text-muted-foreground text-sm">
                              Start a conversation about: {context.title}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ) : (
                  <>
                    {followupMessages.map((message) => (
                      <FollowupMessage key={message.id} message={message} />
                    ))}
                    {followupLoading && (
                      <FollowupMessage
                        message={{
                          id: "loading",
                          content: "",
                          role: "assistant",
                          timestamp: new Date(),
                        }}
                        isLoading={true}
                      />
                    )}
                  </>
                )}
              </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="border-t bg-background items-center p-4 ">
              <div className="max-w-4xl mx-auto">
                <FollowupInput
                  onSendMessage={handleFollowupMessage}
                  disabled={followupLoading}
                />
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
