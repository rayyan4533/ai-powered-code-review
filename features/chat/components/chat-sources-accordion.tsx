"use client";

import { useState } from "react";
import { ChatSnippet } from "../types";
import { CaretDown, CaretRight, Code, FileText } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";

export function ChatSourcesAccordion({
    sources,
    snippets,
}: {
    sources: string[];
    snippets?: ChatSnippet[];
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [activeSnippetIdx, setActiveSnippetIdx] = useState<number | null>(null);

    if (!sources || sources.length === 0) {
        return null;
    }

    return (
        <div className="mt-3 pt-3 border-t border-border/50 text-xs">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
                {isOpen ? <CaretDown className="size-3.5" /> : <CaretRight className="size-3.5" />}
                <span>Indexed Sources ({sources.length})</span>
            </button>

            {isOpen && (
                <div className="mt-2.5 flex flex-col gap-2">
                    <div className="flex flex-wrap gap-1.5">
                        {sources.map((src, i) => (
                            <Badge
                                key={i}
                                variant="outline"
                                className="font-mono text-[11px] px-2 py-0.5 flex items-center gap-1 bg-muted/40 hover:bg-muted cursor-pointer"
                                onClick={() => {
                                    if (snippets && snippets.length > 0) {
                                        const idx = snippets.findIndex((s) => s.filePath === src);
                                        setActiveSnippetIdx(activeSnippetIdx === idx ? null : idx);
                                    }
                                }}
                            >
                                <FileText className="size-3 text-muted-foreground" />
                                {src}
                            </Badge>
                        ))}
                    </div>

                    {snippets && snippets.length > 0 && activeSnippetIdx !== null && (
                        <div className="mt-2 rounded-md border border-border/80 bg-zinc-950 p-3 text-zinc-100 font-mono text-[11px] overflow-x-auto max-h-60">
                            <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-zinc-800 text-zinc-400">
                                <span className="flex items-center gap-1">
                                    <Code className="size-3" />
                                    {snippets[activeSnippetIdx]?.filePath}
                                </span>
                                {snippets[activeSnippetIdx]?.score !== undefined && (
                                    <span className="text-[10px] text-zinc-500">
                                        Relevance: {(snippets[activeSnippetIdx].score! * 100).toFixed(1)}%
                                    </span>
                                )}
                            </div>
                            <pre className="whitespace-pre-wrap leading-relaxed">
                                {snippets[activeSnippetIdx]?.text}
                            </pre>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
