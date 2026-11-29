import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";

/** Themed markdown renderer for AI review comments and chat answers. */
export function Markdown({ children, className }: { children: string; className?: string }) {
    return (
        <div className={cn("max-w-none text-foreground/90 text-sm leading-relaxed break-words", className)}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
                    a: ({ children, href }) => (
                        <a href={href} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-4">
                            {children}
                        </a>
                    ),
                    code({ className, children, ...props }) {
                        const isInline = !className && typeof children === "string" && !children.includes("\n");
                        if (isInline) {
                            return (
                                <code className="bg-muted px-1.5 py-0.5 rounded-sm font-mono text-[0.8em] text-primary" {...props}>
                                    {children}
                                </code>
                            );
                        }
                        return (
                            <code className={cn("font-mono text-xs", className)} {...props}>
                                {children}
                            </code>
                        );
                    },
                    pre: ({ children }) => (
                        <pre className="bg-[oklch(0.16_0.004_60)] my-3 p-4 border border-border rounded-sm overflow-x-auto text-[oklch(0.92_0.004_85)] leading-relaxed">
                            {children}
                        </pre>
                    ),
                    ul: ({ children }) => <ul className="space-y-1 my-2 ml-5 list-disc marker:text-primary">{children}</ul>,
                    ol: ({ children }) => <ol className="space-y-1 my-2 ml-5 marker:font-mono marker:text-muted-foreground list-decimal">{children}</ol>,
                    h1: ({ children }) => <h1 className="mt-5 first:mt-0 mb-2 font-semibold text-lg uppercase tracking-tight">{children}</h1>,
                    h2: ({ children }) => (
                        <h2 className="mt-5 first:mt-0 mb-2 pb-1.5 border-border border-b font-semibold text-base tracking-tight">{children}</h2>
                    ),
                    h3: ({ children }) => <h3 className="mt-4 mb-1.5 label-mono text-primary">{children}</h3>,
                    blockquote: ({ children }) => (
                        <blockquote className="my-3 pl-3 border-primary/60 border-l-2 text-muted-foreground">{children}</blockquote>
                    ),
                    table: ({ children }) => (
                        <div className="my-3 border border-border overflow-x-auto">
                            <table className="w-full text-xs">{children}</table>
                        </div>
                    ),
                    th: ({ children }) => <th className="bg-muted px-3 py-2 text-left label-mono">{children}</th>,
                    td: ({ children }) => <td className="px-3 py-2 border-border border-t">{children}</td>,
                    hr: () => <hr className="my-5 border-border" />,
                }}
            >
                {children}
            </ReactMarkdown>
        </div>
    );
}
