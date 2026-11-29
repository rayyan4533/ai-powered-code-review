import { startOfDay, startOfMonth, subDays } from "date-fns";

import { prisma } from "@/lib/db";

export const PR_STATUS_FILTERS = ["all", "reviewed", "processing", "pending", "rate_limited"] as const;
export type PrStatusFilter = (typeof PR_STATUS_FILTERS)[number];

export function parsePrStatusFilter(value: string | undefined): PrStatusFilter {
    return (PR_STATUS_FILTERS as readonly string[]).includes(value ?? "")
        ? (value as PrStatusFilter)
        : "all";
}

export type PullRequestRow = {
    id: string;
    repoFullName: string;
    prNumber: number;
    title: string;
    authorLogin: string | null;
    baseBranch: string;
    headSha: string;
    status: string;
    reviewedAt: string | null;
    createdAt: string;
    updatedAt: string;
};

function toRow(pr: {
    id: string;
    repoFullName: string;
    prNumber: number;
    title: string;
    authorLogin: string | null;
    baseBranch: string;
    headSha: string;
    status: string;
    reviewedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}): PullRequestRow {
    return {
        id: pr.id,
        repoFullName: pr.repoFullName,
        prNumber: pr.prNumber,
        title: pr.title,
        authorLogin: pr.authorLogin,
        baseBranch: pr.baseBranch,
        headSha: pr.headSha,
        status: pr.status,
        reviewedAt: pr.reviewedAt?.toISOString() ?? null,
        createdAt: pr.createdAt.toISOString(),
        updatedAt: pr.updatedAt.toISOString(),
    };
}

const ROW_SELECT = {
    id: true,
    repoFullName: true,
    prNumber: true,
    title: true,
    authorLogin: true,
    baseBranch: true,
    headSha: true,
    status: true,
    reviewedAt: true,
    createdAt: true,
    updatedAt: true,
} as const;

/** Pull requests received for an installation, newest activity first. */
export async function listPullRequests(
    installationId: number,
    { status = "all", repo, take = 100 }: { status?: PrStatusFilter; repo?: string; take?: number } = {}
) {
    const where = {
        installationId,
        ...(status !== "all" ? { status } : {}),
        ...(repo ? { repoFullName: repo } : {}),
    };

    const [rows, grouped] = await Promise.all([
        prisma.pullRequest.findMany({
            where,
            orderBy: { updatedAt: "desc" },
            take,
            select: ROW_SELECT,
        }),
        prisma.pullRequest.groupBy({
            by: ["status"],
            where: { installationId, ...(repo ? { repoFullName: repo } : {}) },
            _count: { _all: true },
        }),
    ]);

    const counts: Record<PrStatusFilter, number> = {
        all: 0,
        reviewed: 0,
        processing: 0,
        pending: 0,
        rate_limited: 0,
    };
    for (const group of grouped) {
        counts.all += group._count._all;
        if (group.status in counts) {
            counts[group.status as PrStatusFilter] += group._count._all;
        }
    }

    return { rows: rows.map(toRow), counts };
}

/** A single pull request with its AI review, scoped to the installation. */
export async function getPullRequest(installationId: number, id: string) {
    const pr = await prisma.pullRequest.findFirst({
        where: { id, installationId },
        select: { ...ROW_SELECT, reviewComment: true },
    });

    if (!pr) {
        return null;
    }

    return { ...toRow(pr), reviewComment: pr.reviewComment };
}

export type OverviewStats = {
    totalPrs: number;
    reviewedThisMonth: number;
    inFlight: number;
    rateLimited: number;
    syncedRepos: number;
    indexedChunks: number;
    /** Reviews completed per day over the last 14 days, oldest first. */
    daily: { date: string; count: number }[];
    recentPrs: PullRequestRow[];
    recentSyncs: { repoFullName: string; branch: string; status: string; chunkCount: number; syncedAt: string | null }[];
};

export async function getOverviewStats(installationId: number): Promise<OverviewStats> {
    const since = startOfDay(subDays(new Date(), 13));

    const [totalPrs, reviewedThisMonth, inFlight, rateLimited, syncAgg, reviewedRecent, recentPrs, recentSyncs] =
        await Promise.all([
            prisma.pullRequest.count({ where: { installationId } }),
            prisma.pullRequest.count({
                where: { installationId, status: "reviewed", reviewedAt: { gte: startOfMonth(new Date()) } },
            }),
            prisma.pullRequest.count({ where: { installationId, status: { in: ["pending", "processing"] } } }),
            prisma.pullRequest.count({ where: { installationId, status: "rate_limited" } }),
            prisma.repoSync.aggregate({
                where: { installationId, status: "synced" },
                _count: { _all: true },
                _sum: { chunkCount: true },
            }),
            prisma.pullRequest.findMany({
                where: { installationId, status: "reviewed", reviewedAt: { gte: since } },
                select: { reviewedAt: true },
            }),
            prisma.pullRequest.findMany({
                where: { installationId },
                orderBy: { updatedAt: "desc" },
                take: 6,
                select: ROW_SELECT,
            }),
            prisma.repoSync.findMany({
                where: { installationId },
                orderBy: { updatedAt: "desc" },
                take: 5,
                select: { repoFullName: true, branch: true, status: true, chunkCount: true, syncedAt: true },
            }),
        ]);

    const buckets = new Map<string, number>();
    for (let i = 13; i >= 0; i--) {
        buckets.set(startOfDay(subDays(new Date(), i)).toISOString(), 0);
    }
    for (const pr of reviewedRecent) {
        if (!pr.reviewedAt) continue;
        const key = startOfDay(pr.reviewedAt).toISOString();
        buckets.set(key, (buckets.get(key) ?? 0) + 1);
    }

    return {
        totalPrs,
        reviewedThisMonth,
        inFlight,
        rateLimited,
        syncedRepos: syncAgg._count._all,
        indexedChunks: syncAgg._sum.chunkCount ?? 0,
        daily: [...buckets.entries()].map(([date, count]) => ({ date, count })),
        recentPrs: recentPrs.map(toRow),
        recentSyncs: recentSyncs.map((s) => ({ ...s, syncedAt: s.syncedAt?.toISOString() ?? null })),
    };
}
