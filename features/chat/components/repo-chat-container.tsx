"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { format } from "date-fns";
import { ChatMessage, RepoChatMeta } from "../types";
import { ChatMessageItem } from "./chat-message-item";
import { askRepoQuestionAction } from "../actions";
import { syncRepoCodebase } from "@/features/repo-sync/actions/repo-sync";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
    ArrowsClockwise,
    ChatCenteredDots,
    Code,
    Database,
    FileCode,
    PaperPlaneRight,
    Sparkle,
    Trash,
    WarningCircle,
} from "@phosphor-icons/react";
import { Bot, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const STARTER_PROMPTS = [
    {
        title: "Architecture & Flow",
        prompt: "Can you provide a high-level overview of this codebase architecture and key directories?",
        icon: FileCode,
    },
    {
        title: "Authentication Flow",
        prompt: "How is authentication handled across this repository and which libraries/routes are used?",
        icon: Code,
    },
    {
        title: "Database Models",
        prompt: "What database models or schemas are defined, and what are the main relationships between them?",
        icon: Database,
    },
    {
        title: "API Endpoints",
        prompt: "List all main API routes and backend handlers in this repo and summarize their purposes.",
        icon: Sparkle,
    },
];

export function RepoChatContainer({
    repos,
    initialRepoFullName,
}: {
    repos: RepoChatMeta[];
    initialRepoFullName?: string;
}) {
    const [selectedRepo, setSelectedRepo] = useState<string>(
        initialRepoFullName && repos.some((r) => r.fullName === initialRepoFullName)
            ? initialRepoFullName
            : repos[0]?.fullName ?? ""
    );

    const [input, setInput] = useState("");
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSyncPending, startSyncTransition] = useTransition();

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const currentRepo = repos.find((r) => r.fullName === selectedRepo);
    const isSynced = currentRepo?.syncStatus === "synced";

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading]);

    const handleSend = async (questionText?: string) => {
        const text = (questionText ?? input).trim();
        if (!text || !selectedRepo || isLoading) return;

        const userMsg: ChatMessage = {
            id: crypto.randomUUID(),
            role: "user",
            content: text,
            createdAt: format(new Date(), "h:mm a"),
        };

        const updatedMessages = [...messages, userMsg];
        setMessages(updatedMessages);
        setInput("");
        setIsLoading(true);

        try {
            const history = updatedMessages.map((m) => ({
                role: m.role,
                content: m.content,
            }));

            const res = await askRepoQuestionAction({
                repoFullName: selectedRepo,
                question: text,
                history,
            });

            const assistantMsg: ChatMessage = {
                id: crypto.randomUUID(),
                role: "assistant",
                content: res.answer,
                createdAt: format(new Date(), "h:mm a"),
                sources: res.sources,
                snippets: res.snippets,
                notSynced: res.notSynced,
            };

            setMessages((prev) => [...prev, assistantMsg]);

            if (res.notSynced) {
                toast.warning("Repository not indexed yet. Please sync it first!");
            }
        } catch (error) {
            console.error("Chat error:", error);
            const errorMsg: ChatMessage = {
                id: crypto.randomUUID(),
                role: "assistant",
                content: "Sorry, an unexpected error occurred while communicating with the AI. Please try again.",
                createdAt: format(new Date(), "h:mm a"),
            };
            setMessages((prev) => [...prev, errorMsg]);
            toast.error("Failed to get answer");
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleSync = () => {
        if (!currentRepo) return;
        startSyncTransition(async () => {
            try {
                await syncRepoCodebase(currentRepo.fullName, currentRepo.defaultBranch);
                toast.success(`Sync requested for ${currentRepo.fullName}. Indexing in background.`);
            } catch (err) {
                console.error("Sync error:", err);
                toast.error("Failed to start sync");
            }
        });
    };

    return (
        <div className="flex flex-col flex-1 h-[calc(100vh-4rem)] p-4 sm:p-6 max-w-6xl w-full mx-auto">
            {/* Header controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
                <div className="flex items-center gap-3">
                    <div className="size-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <ChatCenteredDots className="size-5" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <label htmlFor="repo-select" className="text-xs font-medium text-muted-foreground">
                                Repository:
                            </label>
                            <select
                                id="repo-select"
                                value={selectedRepo}
                                onChange={(e) => {
                                    setSelectedRepo(e.target.value);
                                    setMessages([]);
                                }}
                                className="font-semibold text-sm bg-background border border-border rounded-md px-2.5 py-1 text-foreground focus:outline-hidden focus:ring-1 focus:ring-ring"
                            >
                                {repos.map((r) => (
                                    <option key={r.fullName} value={r.fullName}>
                                        {r.fullName} {r.syncStatus === "synced" ? "✓" : ""}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {currentRepo && (
                        <div className="flex items-center gap-2">
                            <Badge
                                variant={
                                    isSynced
                                        ? "default"
                                        : currentRepo.syncStatus === "syncing"
                                        ? "secondary"
                                        : "outline"
                                }
                                className="text-xs capitalize font-medium"
                            >
                                {currentRepo.syncStatus ?? "Not Synced"}
                            </Badge>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleSync}
                                disabled={isSyncPending || currentRepo.syncStatus === "syncing"}
                                className="gap-1.5 text-xs h-8"
                            >
                                <ArrowsClockwise
                                    className={cn(
                                        "size-3.5",
                                        (isSyncPending || currentRepo.syncStatus === "syncing") && "animate-spin"
                                    )}
                                />
                                {currentRepo.syncStatus === "syncing" ? "Syncing…" : "Sync Codebase"}
                            </Button>
                        </div>
                    )}

                    {messages.length > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setMessages([])}
                            className="gap-1 text-xs text-muted-foreground hover:text-destructive h-8"
                        >
                            <Trash className="size-3.5" />
                            Clear
                        </Button>
                    )}
                </div>
            </div>

            {/* Sync Warning Banner if not synced */}
            {currentRepo && !isSynced && (
                <div className="mt-3 p-3 bg-warning/10 border border-warning/40 rounded-sm flex items-center justify-between text-xs text-warning">
                    <div className="flex items-center gap-2">
                        <WarningCircle className="size-4 shrink-0" />
                        <span>
                            This repository is not indexed yet. Index it to enable AI code retrieval and accurate Q&A.
                        </span>
                    </div>
                    <Button
                        size="sm"
                        variant="secondary"
                        onClick={handleSync}
                        disabled={isSyncPending || currentRepo.syncStatus === "syncing"}
                        className="text-xs h-7 ml-3"
                    >
                        Sync Now
                    </Button>
                </div>
            )}

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
                {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center py-10 px-4">
                        <div className="size-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                            <Bot className="size-6" />
                        </div>
                        <h3 className="font-semibold text-lg text-foreground mb-1">
                            Chat with {selectedRepo || "your Codebase"}
                        </h3>
                        <p className="text-muted-foreground text-xs sm:text-sm max-w-md mb-8">
                            Ask any architectural, logic, or implementation question. Answers are grounded in the actual repository code.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-xl w-full">
                            {STARTER_PROMPTS.map((item, idx) => {
                                const Icon = item.icon;
                                return (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => handleSend(item.prompt)}
                                        className="flex items-start gap-3 p-3 rounded-xl border border-border/70 bg-card hover:bg-muted/40 transition-colors text-left group"
                                    >
                                        <div className="size-7 rounded-lg bg-muted flex items-center justify-center text-muted-foreground group-hover:text-primary shrink-0 mt-0.5">
                                            <Icon className="size-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-xs text-foreground group-hover:text-primary">
                                                {item.title}
                                            </div>
                                            <div className="text-[11px] text-muted-foreground line-clamp-1">
                                                {item.prompt}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <>
                        {messages.map((msg) => (
                            <ChatMessageItem key={msg.id} message={msg} />
                        ))}

                        {isLoading && (
                            <div className="flex gap-3 py-4 px-4 rounded-xl bg-card border border-border/60 max-w-[95%] shadow-xs">
                                <div className="size-8 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
                                    <Loader2 className="size-4 animate-spin" />
                                </div>
                                <div className="flex flex-col gap-1 text-xs text-muted-foreground py-1">
                                    <span className="font-semibold text-foreground">Codebase AI</span>
                                    <span className="flex items-center gap-1.5 animate-pulse">
                                        Searching codebase vectors & formulating answer…
                                    </span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </>
                )}
            </div>

            {/* Input Bar */}
            <div className="pt-3 border-t border-border">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        handleSend();
                    }}
                    className="relative flex items-end gap-2 bg-background border border-border rounded-xl p-2 shadow-xs focus-within:ring-1 focus-within:ring-ring"
                >
                    <Textarea
                        ref={textareaRef}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={
                            isSynced
                                ? `Ask anything about ${selectedRepo}… (Enter to send, Shift+Enter for new line)`
                                : `Ask about ${selectedRepo} (sync first for best results)…`
                        }
                        className="resize-none border-0 shadow-none focus-visible:ring-0 min-h-[44px] max-h-32 text-sm p-1.5"
                        rows={1}
                    />

                    <Button
                        type="submit"
                        size="icon"
                        disabled={!input.trim() || isLoading}
                        className="size-8 shrink-0 rounded-lg"
                    >
                        {isLoading ? (
                            <Loader2 className="size-4 animate-spin" />
                        ) : (
                            <PaperPlaneRight className="size-4" />
                        )}
                    </Button>
                </form>
                <div className="mt-1.5 px-1 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Press Enter to send, Shift+Enter for new line</span>
                    {currentRepo && (
                        <span className="font-mono">
                            {currentRepo.defaultBranch} branch
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
