import type { Metadata } from "next";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { GitPullRequest, GitBranch } from "@phosphor-icons/react/dist/ssr";

import { requiresAuth } from "@/features/auth/actions";
import { DashboardHeader, DashboardPage, PageIntro } from "@/features/dashboard/components/dashboard-header";
import { ConnectGithubState, EmptyState } from "@/features/dashboard/components/panels";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { prStatusMeta, statusBadge } from "@/features/dashboard/lib/status-style";
import { getUserInstallationId } from "@/features/github/server/installation";
import {
    listPullRequests,
    parsePrStatusFilter,
    PR_STATUS_FILTERS,
    type PrStatusFilter,
} from "@/features/pull-requests/server/queries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
    title: "Pull Requests",
};

const FILTER_LABELS: Record<PrStatusFilter, string> = {
    all: "All",
    reviewed: "Reviewed",
    processing: "Reviewing",
    pending: "Queued",
    rate_limited: "Limit reached",
};

export default async function PullRequestsPage({ searchParams }: PageProps<"/dashboard/pull-request">) {
    const session = await requiresAuth();
    const params = await searchParams;
    const status = parsePrStatusFilter(typeof params.status === "string" ? params.status : undefined);
    const repo = typeof params.repo === "string" ? params.repo : undefined;

    const header = (
        <DashboardHeader title="Pull Requests" description="Every PR RayCode received from GitHub and its review status." />
    );

    const installationId = await getUserInstallationId(session.user.id);
    if (!installationId) {
        return (
            <>
                {header}
                <ConnectGithubState description="Install the GitHub App so RayCode can receive pull request webhooks." />
            </>
        );
    }

    const { rows, counts } = await listPullRequests(installationId, { status, repo });

    const hrefFor = (value: PrStatusFilter) => {
        const qs = new URLSearchParams();
        if (value !== "all") qs.set("status", value);
        if (repo) qs.set("repo", repo);
        const s = qs.toString();
        return s ? `${DASHBOARD_ROUTES.pullRequest}?${s}` : DASHBOARD_ROUTES.pullRequest;
    };

    return (
        <>
            {header}
            <DashboardPage>
                <PageIntro
                    eyebrow="Review queue"
                    title="Pull"
                    outline="requests."
                    description={
                        repo
                            ? `Showing pull requests for ${repo}.`
                            : "Opened, synchronized and reopened PRs on repositories where the app is installed."
                    }
                >
                    {repo ? (
                        <Link
                            href={status === "all" ? DASHBOARD_ROUTES.pullRequest : `${DASHBOARD_ROUTES.pullRequest}?status=${status}`}
                            className="text-muted-foreground hover:text-primary label-mono">
                            Clear repo filter ×
                        </Link>
                    ) : null}
                </PageIntro>

                <nav className="flex gap-1 border-border border-b overflow-x-auto" aria-label="Filter by status">
                    {PR_STATUS_FILTERS.map((value) => {
                        const active = value === status;
                        return (
                            <Link
                                key={value}
                                href={hrefFor(value)}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                    "flex items-center gap-2 -mb-px px-3 py-2.5 border-b-2 whitespace-nowrap transition-colors label-mono",
                                    active
                                        ? "border-primary text-foreground"
                                        : "border-transparent text-muted-foreground hover:text-foreground"
                                )}
                            >
                                {FILTER_LABELS[value]}
                                <span className="bg-muted px-1.5 rounded-sm tabular-nums">{counts[value]}</span>
                            </Link>
                        );
                    })}
                </nav>

                {rows.length === 0 ? (
                    <EmptyState
                        title="Nothing"
                        outline="here."
                        description={
                            status === "all"
                                ? "Open a pull request on a connected repository — RayCode picks it up automatically."
                                : `No pull requests with status “${FILTER_LABELS[status]}”.`
                        }
                        className="border border-border border-dashed rounded-sm"
                    />
                ) : (
                    <ul className="bg-card border border-border rounded-sm divide-y divide-border">
                        {rows.map((pr) => {
                            const meta = prStatusMeta(pr.status);
                            return (
                                <li key={pr.id}>
                                    <Link
                                        href={`${DASHBOARD_ROUTES.pullRequest}/${pr.id}`}
                                        className="group flex sm:flex-row flex-col sm:items-center gap-3 hover:bg-muted/40 px-4 py-4 transition-colors"
                                    >
                                        <div className="flex flex-1 items-start gap-3 min-w-0">
                                            <GitPullRequest
                                                weight="bold"
                                                className={cn("mt-0.5 size-4 shrink-0", pr.status === "reviewed" ? "text-success" : "text-muted-foreground")}
                                            />
                                            <div className="flex flex-col gap-1 min-w-0">
                                                <span className="font-medium group-hover:text-primary text-sm truncate transition-colors">
                                                    {pr.title}
                                                </span>
                                                <span className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-muted-foreground">
                                                    <span>
                                                        {pr.repoFullName}
                                                        <span className="text-primary">#{pr.prNumber}</span>
                                                    </span>
                                                    <span className="inline-flex items-center gap-1">
                                                        <GitBranch className="size-3" />
                                                        {pr.baseBranch}
                                                    </span>
                                                    {pr.authorLogin ? <span>@{pr.authorLogin}</span> : null}
                                                    <span>{pr.headSha.slice(0, 7)}</span>
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 sm:ml-auto pl-7 sm:pl-0">
                                            <span className="font-mono text-[11px] text-muted-foreground whitespace-nowrap">
                                                {formatDistanceToNow(new Date(pr.updatedAt), { addSuffix: true })}
                                            </span>
                                            <span className={statusBadge(meta.tone)}>{meta.label}</span>
                                        </div>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </DashboardPage>
        </>
    );
}
