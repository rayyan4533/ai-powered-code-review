import type { Metadata } from "next";
import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import { ChatCenteredDots, CheckCircle, Circle, GitPullRequest, GithubLogo } from "@phosphor-icons/react/dist/ssr";

import { Button } from "@/components/ui/button";
import { requiresAuth } from "@/features/auth/actions";
import { getUsageSummary } from "@/features/billing/server/usage";
import { UpgradeButton } from "@/features/billing/components/upgrade-button";
import { DashboardHeader, DashboardPage, PageIntro } from "@/features/dashboard/components/dashboard-header";
import { Panel, PanelLink, StatCard } from "@/features/dashboard/components/panels";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { prStatusMeta, statusBadge, syncStatusTone } from "@/features/dashboard/lib/status-style";
import { getInstallationStatus, getUserInstallationId } from "@/features/github/server/installation";
import { getOverviewStats, type OverviewStats } from "@/features/pull-requests/server/queries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
    title: "Overview",
};

function firstName(name: string | null | undefined) {
    return name?.trim().split(/\s+/)[0] ?? "there";
}

export default async function DashboardOverviewPage() {
    const session = await requiresAuth();
    const [installation, installationId, usage] = await Promise.all([
        getInstallationStatus(session.user.id),
        getUserInstallationId(session.user.id),
        getUsageSummary(session.user.id),
    ]);

    const stats = installationId ? await getOverviewStats(installationId) : null;

    const steps = [
        { done: installation.connected, label: "Install the GitHub App", href: DASHBOARD_ROUTES.github },
        { done: (stats?.syncedRepos ?? 0) > 0, label: "Index a repository", href: DASHBOARD_ROUTES.repos },
        { done: (stats?.totalPrs ?? 0) > 0, label: "Open a pull request", href: DASHBOARD_ROUTES.pullRequest },
    ];
    const onboarding = steps.some((s) => !s.done);

    return (
        <>
            <DashboardHeader title="Overview" description="Reviews, indexing and usage across your connected repositories." />
            <DashboardPage>
                <PageIntro
                    eyebrow={`Welcome back, ${firstName(session.user.name)}`}
                    title="Every pull request,"
                    outline="reviewed."
                    description="RayCode reads each PR against your indexed codebase and posts a review straight to GitHub."
                >
                    <Button variant="outline" nativeButton={false} render={<Link href={DASHBOARD_ROUTES.chat} />}>
                        <ChatCenteredDots />
                        Ask the codebase
                    </Button>
                    <Button nativeButton={false} render={<Link href={DASHBOARD_ROUTES.pullRequest} />}>
                        <GitPullRequest />
                        View pull requests
                    </Button>
                </PageIntro>

                {onboarding ? <Onboarding steps={steps} /> : null}

                <div className="gap-px grid grid-cols-2 lg:grid-cols-4 bg-border border border-border rounded-sm overflow-hidden">
                    <StatCard
                        label="Reviews this month"
                        value={usage.used}
                        accent
                        hint={usage.limit === null ? "Unlimited on Pro" : `${Math.max(usage.limit - usage.used, 0)} of ${usage.limit} left`}
                    />
                    <StatCard label="Pull requests" value={stats?.totalPrs ?? 0} hint="Received via webhook" />
                    <StatCard label="In flight" value={stats?.inFlight ?? 0} hint="Queued or reviewing now" />
                    <StatCard
                        label="Indexed repos"
                        value={stats?.syncedRepos ?? 0}
                        hint={`${(stats?.indexedChunks ?? 0).toLocaleString()} code chunks`}
                    />
                </div>

                <div className="gap-6 grid lg:grid-cols-3">
                    <ActivityPanel daily={stats?.daily ?? []} className="lg:col-span-2" />
                    <UsagePanel used={usage.used} limit={usage.limit} rateLimited={stats?.rateLimited ?? 0} />
                </div>

                <div className="gap-6 grid lg:grid-cols-3">
                    <RecentPrsPanel prs={stats?.recentPrs ?? []} className="lg:col-span-2" />
                    <RecentSyncsPanel syncs={stats?.recentSyncs ?? []} />
                </div>
            </DashboardPage>
        </>
    );
}

function Onboarding({ steps }: { steps: { done: boolean; label: string; href: string }[] }) {
    return (
        <Panel title="Get started" bodyClassName="grid sm:grid-cols-3">
            {steps.map((step, i) => (
                <Link
                    key={step.label}
                    href={step.href}
                    className="group flex items-center gap-3 hover:bg-muted/50 p-4 border-border sm:border-r last:border-r-0 border-b sm:border-b-0 last:border-b-0 transition-colors"
                >
                    {step.done ? (
                        <CheckCircle weight="fill" className="size-5 text-success shrink-0" />
                    ) : (
                        <Circle className="size-5 text-muted-foreground shrink-0" />
                    )}
                    <span className="flex flex-col">
                        <span className="text-muted-foreground label-mono">Step {i + 1}</span>
                        <span className={cn("text-sm", step.done && "text-muted-foreground line-through")}>{step.label}</span>
                    </span>
                </Link>
            ))}
        </Panel>
    );
}

function ActivityPanel({ daily, className }: { daily: OverviewStats["daily"]; className?: string }) {
    const max = Math.max(1, ...daily.map((d) => d.count));
    const total = daily.reduce((sum, d) => sum + d.count, 0);

    return (
        <Panel title="Reviews · last 14 days" action={<span className="font-mono text-muted-foreground text-xs">{total} total</span>} className={className}>
            <div className="flex flex-col gap-2 p-4 h-56">
                <div className="flex flex-1 items-end gap-1.5">
                    {daily.map((d) => (
                        <div key={d.date} className="group relative flex flex-col flex-1 justify-end h-full">
                            <div
                                className={cn(
                                    "rounded-t-[2px] w-full transition-colors",
                                    d.count > 0 ? "bg-primary/80 group-hover:bg-primary" : "bg-border"
                                )}
                                style={{ height: d.count > 0 ? `${(d.count / max) * 100}%` : "2px" }}
                            />
                            <span className="-top-6 left-1/2 absolute bg-popover opacity-0 group-hover:opacity-100 px-1.5 py-0.5 border border-border rounded-sm font-mono text-[10px] whitespace-nowrap transition-opacity -translate-x-1/2 pointer-events-none">
                                {format(new Date(d.date), "MMM d")} · {d.count}
                            </span>
                        </div>
                    ))}
                </div>
                <div className="flex justify-between font-mono text-[10px] text-muted-foreground">
                    <span>{daily[0] ? format(new Date(daily[0].date), "MMM d") : ""}</span>
                    <span>Today</span>
                </div>
            </div>
        </Panel>
    );
}

function UsagePanel({ used, limit, rateLimited }: { used: number; limit: number | null; rateLimited: number }) {
    const pct = limit === null ? 100 : Math.min(100, Math.round((used / limit) * 100));

    return (
        <Panel title="Plan usage" action={<PanelLink href={DASHBOARD_ROUTES.settings}>Billing</PanelLink>}>
            <div className="flex flex-col gap-4 p-4">
                <div className="flex items-baseline gap-2">
                    <span className="font-semibold text-3xl tabular-nums">{used}</span>
                    <span className="font-mono text-muted-foreground text-sm">/ {limit ?? "∞"} reviews</span>
                </div>
                <div className="bg-muted rounded-full h-1.5 overflow-hidden">
                    <div
                        className={cn("rounded-full h-full", limit !== null && used >= limit ? "bg-destructive" : "bg-primary")}
                        style={{ width: `${pct}%` }}
                    />
                </div>
                {rateLimited > 0 ? (
                    <p className={statusBadge("warning", "w-fit")}>{rateLimited} PR skipped · limit reached</p>
                ) : null}
                {limit !== null ? (
                    <>
                        <p className="text-muted-foreground text-xs">
                            Free plan resets on the 1st. Pro removes the limit and reviews every PR.
                        </p>
                        <UpgradeButton className="w-full" />
                    </>
                ) : (
                    <p className="text-muted-foreground text-xs">You&apos;re on Pro — every pull request gets reviewed.</p>
                )}
            </div>
        </Panel>
    );
}

function RecentPrsPanel({ prs, className }: { prs: OverviewStats["recentPrs"]; className?: string }) {
    return (
        <Panel title="Recent pull requests" action={<PanelLink href={DASHBOARD_ROUTES.pullRequest}>View all</PanelLink>} className={className}>
            {prs.length === 0 ? (
                <p className="p-6 text-muted-foreground text-sm text-center">
                    No pull requests yet. Open one on a connected repo and it shows up here.
                </p>
            ) : (
                <ul className="divide-y divide-border">
                    {prs.map((pr) => {
                        const meta = prStatusMeta(pr.status);
                        return (
                            <li key={pr.id}>
                                <Link
                                    href={`${DASHBOARD_ROUTES.pullRequest}/${pr.id}`}
                                    className="flex items-center gap-3 hover:bg-muted/40 px-4 py-3 transition-colors"
                                >
                                    <GitPullRequest className="size-4 text-muted-foreground shrink-0" />
                                    <span className="flex flex-col flex-1 min-w-0">
                                        <span className="text-sm truncate">{pr.title}</span>
                                        <span className="font-mono text-[11px] text-muted-foreground truncate">
                                            {pr.repoFullName}#{pr.prNumber} · {formatDistanceToNow(new Date(pr.updatedAt), { addSuffix: true })}
                                        </span>
                                    </span>
                                    <span className={statusBadge(meta.tone)}>{meta.label}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Panel>
    );
}

function RecentSyncsPanel({ syncs }: { syncs: OverviewStats["recentSyncs"] }) {
    return (
        <Panel title="Indexing" action={<PanelLink href={DASHBOARD_ROUTES.repos}>Repos</PanelLink>}>
            {syncs.length === 0 ? (
                <div className="flex flex-col items-center gap-3 p-6 text-center">
                    <GithubLogo className="size-6 text-muted-foreground" />
                    <p className="text-muted-foreground text-sm">Index a repository to power reviews and chat.</p>
                </div>
            ) : (
                <ul className="divide-y divide-border">
                    {syncs.map((s) => (
                        <li key={s.repoFullName} className="flex items-center gap-3 px-4 py-3">
                            <span className="flex flex-col flex-1 min-w-0">
                                <span className="font-mono text-xs truncate">{s.repoFullName}</span>
                                <span className="text-[11px] text-muted-foreground">
                                    {s.branch} · {s.chunkCount.toLocaleString()} chunks
                                </span>
                            </span>
                            <span className={statusBadge(syncStatusTone(s.status))}>{s.status}</span>
                        </li>
                    ))}
                </ul>
            )}
        </Panel>
    );
}
