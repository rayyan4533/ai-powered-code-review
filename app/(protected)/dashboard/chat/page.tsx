import type { Metadata } from "next";
import Link from "next/link";
import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { getInstallationStatus, getUserInstallationId } from "@/features/github/server/installation";
import { getInstallationRepo } from "@/features/github/server/repo";
import { getRepoSyncStatuses } from "@/features/repo-sync/server/repo-sync";
import { Button } from "@/components/ui/button";
import { requiresAuth } from "@/features/auth/actions";
import { RepoChatContainer } from "@/features/chat/components/repo-chat-container";
import { RepoChatMeta } from "@/features/chat/types";
import { ConnectGithubState, EmptyState } from "@/features/dashboard/components/panels";

export const metadata: Metadata = {
    title: "Codebase Chat",
};

export default async function DashboardChatPage({
    searchParams,
}: {
    searchParams?: Promise<{ repo?: string }>;
}) {
    const session = await requiresAuth();
    const resolvedParams = searchParams ? await searchParams : {};
    const initialRepoFullName = resolvedParams.repo;

    const installation = await getInstallationStatus(session.user.id);

    const header = (
        <DashboardHeader
            title="Codebase Chat & Q&A"
            description="Chat with your indexed repositories using AI-powered RAG code search."
        />
    );

    if (!installation.connected) {
        return (
            <>
                {header}
                <ConnectGithubState description="Connect the GitHub App first to select and chat with repositories." />
            </>
        );
    }

    const installationId = await getUserInstallationId(session.user.id);
    let repos: RepoChatMeta[] = [];

    if (installationId) {
        try {
            const data = await getInstallationRepo(installationId, 1);
            const repoFullNames = data.repos.map((r) => r.fullName);
            const syncStatuses = await getRepoSyncStatuses(repoFullNames);

            repos = data.repos.map((repo) => ({
                fullName: repo.fullName,
                name: repo.name,
                defaultBranch: repo.defaultBranch,
                visibility: repo.visibility,
                syncStatus: syncStatuses[repo.fullName] ?? null,
            }));
        } catch (error) {
            console.error("Failed to load installation repos for chat:", error);
        }
    }

    return (
        <div className="flex flex-col flex-1 h-full min-h-0">
            {header}
            {repos.length === 0 ? (
                <EmptyState
                    title="No"
                    outline="repositories."
                    description="The GitHub App installation doesn't include any repositories yet."
                >
                    <Button nativeButton={false} render={<Link href={DASHBOARD_ROUTES.repos} />}>
                        View repositories
                    </Button>
                </EmptyState>
            ) : (
                <RepoChatContainer repos={repos} initialRepoFullName={initialRepoFullName} />
            )}
        </div>
    );
}
