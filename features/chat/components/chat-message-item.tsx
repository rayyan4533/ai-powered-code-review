"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ChatMessage } from "../types";
import { ChatSourcesAccordion } from "./chat-sources-accordion";
import { Bot, User as UserIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function ChatMessageItem({ message }: { message: ChatMessage }) {
    const isUser = message.role === "user";

    return (
        <div
            className={cn(
                "flex gap-3 py-4 px-4 rounded-xl transition-colors",
                isUser ? "bg-muted/30 ml-auto max-w-[85%]" : "bg-card border border-border/60 max-w-[95%] shadow-xs"
            )}
        >
            <div
                className={cn(
                    "size-8 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold select-none",
                    isUser
                        ? "bg-primary text-primary-foreground ml-auto order-last"
                        : "bg-primary/10 text-primary border border-primary/20"
                )}
            >
                {isUser ? <UserIcon className="size-4" /> : <Bot className="size-4" />}
            </div>

            <div className="flex-1 min-w-0 overflow-hidden">
                <div className="flex items-center gap-2 mb-1.5">
                    <span className="font-semibold text-xs text-foreground">
                        {isUser ? "You" : "Codebase AI"}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{message.createdAt}</span>
                </div>

                <div className="prose prose-sm dark:prose-invert max-w-none break-words text-sm leading-relaxed text-foreground/90">
                    <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                            p: ({ children }) => <p className="mb-2.5 last:mb-0">{children}</p>,
                            code({ className, children, ...props }) {
                                const isInline = !className && typeof children === "string" && !children.includes("\n");
                                if (isInline) {
                                    return (
                                        <code
                                            className="px-1.5 py-0.5 rounded-md bg-muted font-mono text-xs text-primary font-medium"
                                            {...props}
                                        >
                                            {children}
                                        </code>
                                    );
                                }
                                return (
                                    <div className="my-3 rounded-lg overflow-hidden border border-border/70 bg-zinc-950">
                                        <pre className="p-3 text-zinc-100 font-mono text-xs overflow-x-auto leading-relaxed">
                                            <code className={className} {...props}>
                                                {children}
                                            </code>
                                        </pre>
                                    </div>
                                );
                            },
                            ul: ({ children }) => <ul className="my-2 ml-4 list-disc space-y-1">{children}</ul>,
                            ol: ({ children }) => <ol className="my-2 ml-4 list-decimal space-y-1">{children}</ol>,
                            h1: ({ children }) => <h1 className="text-base font-bold mt-3 mb-2">{children}</h1>,
                            h2: ({ children }) => <h2 className="text-sm font-bold mt-2.5 mb-1.5">{children}</h2>,
                            h3: ({ children }) => <h3 className="text-xs font-semibold mt-2 mb-1">{children}</h3>,
                            blockquote: ({ children }) => (
                                <blockquote className="border-l-2 border-primary/40 pl-3 italic text-muted-foreground my-2">
                                    {children}
                                </blockquote>
                            ),
                        }}
                    >
                        {message.content}
                    </ReactMarkdown>
                </div>

                {!isUser && message.sources && message.sources.length > 0 && (
                    <ChatSourcesAccordion sources={message.sources} snippets={message.snippets} />
                )}
            </div>
        </div>
    );
}
