/**
 * Top bar shown on every dashboard page.
 *
 * Contains the sidebar toggle (for mobile/collapsed mode), a mono breadcrumb,
 * the page title + optional description, and optional right-side actions.
 */

"use client";

import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { cn } from "@/lib/utils";

type DashboardHeaderProps = {
    title: string;
    description?: string;
    /** Small mono label above the title; defaults to "Dashboard". */
    eyebrow?: string;
    actions?: React.ReactNode;
};

export function DashboardHeader({ title, description, eyebrow = "Dashboard", actions }: DashboardHeaderProps) {
    return (
        <header className="top-0 z-10 sticky flex items-center gap-3 bg-background/85 backdrop-blur px-4 sm:px-6 border-border border-b h-14 shrink-0">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="h-5" />
            <div className="flex flex-col flex-1 min-w-0">
                <span className="label-mono text-[10px] text-muted-foreground leading-none">
                    {eyebrow} <span className="text-primary">/</span>
                </span>
                <h1 className="mt-1 font-semibold text-sm leading-none truncate">{title}</h1>
            </div>
            {description ? (
                <p className="hidden lg:block max-w-md text-muted-foreground text-xs text-right truncate">{description}</p>
            ) : null}
            {actions}
            <ModeToggle />
        </header>
    );
}

/** Standard page body wrapper with consistent padding and max width. */
export function DashboardPage({ children, className }: { children: React.ReactNode; className?: string }) {
    return <div className={cn("flex flex-col flex-1 gap-6 mx-auto p-4 sm:p-6 w-full max-w-6xl", className)}>{children}</div>;
}

/** Big page intro: eyebrow + display heading, Inngest-style. */
export function PageIntro({
    eyebrow,
    title,
    outline,
    description,
    children,
}: {
    eyebrow: string;
    title: string;
    /** Trailing word rendered as stroke-only type. */
    outline?: string;
    description?: string;
    children?: React.ReactNode;
}) {
    return (
        <div className="flex sm:flex-row flex-col sm:justify-between sm:items-end gap-4">
            <div className="space-y-3">
                <p className="eyebrow">{eyebrow}</p>
                <h2 className="font-semibold text-3xl sm:text-4xl uppercase leading-[0.95] tracking-tight">
                    {title}
                    {outline ? (
                        <>
                            {" "}
                            <span className="text-outline">{outline}</span>
                        </>
                    ) : null}
                </h2>
                {description ? <p className="max-w-xl text-muted-foreground text-sm">{description}</p> : null}
            </div>
            {children ? <div className="flex flex-wrap gap-2">{children}</div> : null}
        </div>
    );
}
