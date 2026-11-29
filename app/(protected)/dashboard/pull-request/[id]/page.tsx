import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { format, formatDistanceToNow } from "date-fns";
import { ArrowLeft, ArrowSquareOut, ChatCenteredDots } from "@phosphor-icons/react/dist/ssr";

import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/markdown";
import { requiresAuth } from "@/features/auth/actions";
import { DashboardHeader, DashboardPage } from "@/features/dashboard/components/dashboard-header";
import { EmptyState, Panel } from "@/features/dashboard/components/panels";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { prStatusMeta, statusBadge } from "@/features/dashboard/lib/status-style";
import { getUserInstallationId } from "@/features/github/server/installation";
import { getPullRequest } from "@/features/pull-requests/server/queries";

export const metadata: Metadata = {
    title: "Pull Request",
};

export default async function PullRequestDetailPage({ params }: PageProps<"/dashboard/pull-request/[id]">) {
    const session = await requiresAuth();
    const { id } = await params;

    const installationId = await getUserInstallationId(session.user.id);
    if (!installationId) {
        notFound();
    }

    const pr = await getPullRequest(installationId, id);
    if (!pr) {
        notFound();
    }

    const meta = prStatusMeta(pr.status);
    const githubUrl = `https://github.com/${pr.repoFullName}/pull/${pr.prNumber}`;

    const details: [string, React.ReactNode][] = [
        ["Repository", <span key="r" className="font-mono">{pr.repoFullName}</span>],
        ["Base branch", <span key="b" className="font-mono">{pr.baseBranch}</span>],
        ["Head commit", <span key="h" className="font-mono">{pr.headSha.slice(0, 12)}</span>],
        ["Author", pr.authorLogin ? `@${pr.authorLogin}` : "—"],
        ["Received", format(new Date(pr.createdAt), "MMM d, yyyy · h:mm a")],
        ["Reviewed", pr.reviewedAt ? format(new Date(pr.reviewedAt), "MMM d, yyyy · h:mm a") : "—"],
    ];

    return (
        <>
            <DashboardHeader eyebrow="Pull Requests" title={`${pr.repoFullName}#${pr.prNumber}`} />
            <DashboardPage>
                <Link
                    href={DASHBOARD_ROUTES.pullRequest}
                    className="inline-flex items-center gap-1.5 w-fit text-muted-foreground hover:text-primary transition-colors label-mono"
                >
                    <ArrowLeft className="size-3" />
                    All pull requests
                </Link>

                <div className="flex lg:flex-row flex-col lg:justify-between lg:items-end gap-4">
                    <div className="space-y-3 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="eyebrow">#{pr.prNumber}</span>
                            <span className={statusBadge(meta.tone)}>{meta.label}</span>
                            <span className="font-mono text-[11px] text-muted-foreground">
                                updated {formatDistanceToNow(new Date(pr.updatedAt), { addSuffix: true })}
                            </span>
                        </div>
                        <h2 className="font-semibold text-2xl sm:text-3xl leading-tight tracking-tight">{pr.title}</h2>
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                        <Button
                            variant="outline"
                            nativeButton={false}
                            render={<Link href={`${DASHBOARD_ROUTES.chat}?repo=${encodeURIComponent(pr.repoFullName)}`} />}
                        >
                            <ChatCenteredDots />
                            Ask about repo
                        </Button>
                        <Button nativeButton={false} render={<a href={githubUrl} target="_blank" rel="noreferrer" />}>
                            Open on GitHub
                            <ArrowSquareOut />
                        </Button>
                    </div>
                </div>

                <div className="items-start gap-6 grid lg:grid-cols-[1fr_280px]">
                    <Panel title="AI review" bodyClassName="p-5">
                        {pr.reviewComment ? (
                            <Markdown>{pr.reviewComment}</Markdown>
                        ) : (
                            <EmptyState
                                title={pr.status === "rate_limited" ? "Limit" : "Review"}
                                outline={pr.status === "rate_limited" ? "reached." : "pending."}
                                description={
                                    pr.status === "rate_limited"
                                        ? "This PR arrived after your monthly free reviews ran out. Upgrade to Pro to review every PR."
                                        : "The review is queued or still running. It will appear here and on GitHub when it finishes."
                                }
                                className="py-10"
                            />
                        )}
                    </Panel>

                    <Panel title="Details" className="lg:top-20 lg:sticky">
                        <dl className="divide-y divide-border">
                            {details.map(([label, value]) => (
                                <div key={label} className="flex flex-col gap-1 px-4 py-3">
                                    <dt className="text-muted-foreground label-mono">{label}</dt>
                                    <dd className="text-sm break-all">{value}</dd>
                                </div>
                            ))}
                        </dl>
                    </Panel>
                </div>
            </DashboardPage>
        </>
    );
}
