import Link from "next/link";
import { ArrowRight, GithubLogo } from "@phosphor-icons/react/dist/ssr";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";

/** Hairline-bordered section with a mono header row. */
export function Panel({
    title,
    action,
    children,
    className,
    bodyClassName,
}: {
    title: string;
    action?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
    bodyClassName?: string;
}) {
    return (
        <section className={cn("flex flex-col bg-card border border-border rounded-sm", className)}>
            <header className="flex justify-between items-center gap-3 px-4 border-border border-b h-11">
                <h3 className="text-muted-foreground label-mono">{title}</h3>
                {action}
            </header>
            <div className={cn("flex-1", bodyClassName)}>{children}</div>
        </section>
    );
}

/** Large number with a mono label, used in the Overview stat strip. */
export function StatCard({
    label,
    value,
    hint,
    accent,
}: {
    label: string;
    value: React.ReactNode;
    hint?: React.ReactNode;
    accent?: boolean;
}) {
    return (
        <div className="flex flex-col gap-3 bg-card p-5">
            <span className="text-muted-foreground label-mono">{label}</span>
            <span className={cn("font-semibold text-4xl tabular-nums leading-none tracking-tight", accent && "text-primary")}>
                {value}
            </span>
            {hint ? <span className="text-muted-foreground text-xs">{hint}</span> : null}
        </div>
    );
}

/** Text link styled as a mono "VIEW ALL →" action. */
export function PanelLink({ href, children }: { href: string; children: React.ReactNode }) {
    return (
        <Link
            href={href}
            className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors label-mono"
        >
            {children}
            <ArrowRight className="size-3" />
        </Link>
    );
}

/** Empty / blocked state with an outlined headline. */
export function EmptyState({
    title,
    outline,
    description,
    children,
    className,
}: {
    title: string;
    outline?: string;
    description?: string;
    children?: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn("flex flex-col flex-1 justify-center items-center gap-4 px-6 py-16 text-center", className)}>
            <p className="font-semibold text-2xl sm:text-3xl uppercase leading-tight tracking-tight">
                {title} {outline ? <span className="text-outline">{outline}</span> : null}
            </p>
            {description ? <p className="max-w-md text-muted-foreground text-sm">{description}</p> : null}
            {children ? <div className="flex flex-wrap justify-center gap-2 mt-2">{children}</div> : null}
        </div>
    );
}

/** Shown on pages that need the GitHub App installed first. */
export function ConnectGithubState({ description }: { description: string }) {
    return (
        <EmptyState title="Connect" outline="GitHub." description={description}>
            <Button nativeButton={false} render={<Link href={DASHBOARD_ROUTES.github} />}>
                <GithubLogo />
                Install GitHub App
            </Button>
        </EmptyState>
    );
}
