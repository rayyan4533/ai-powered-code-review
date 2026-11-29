import type { Metadata } from "next";

import { DashboardHeader, DashboardPage, PageIntro } from "@/features/dashboard/components/dashboard-header";
import { ConnectGithubState } from "@/features/dashboard/components/panels";
import { getInstallationStatus } from "@/features/github/server/installation";
import { requiresAuth } from "@/features/auth/actions";
import { RepoList } from "@/features/dashboard/components/repo-list";

export const metadata: Metadata = {
    title: "Repositories",
};

/**
 * Repositories list page with GitHub connection guard.
 */
export default async function DashboardReposPage() {
    const session = await requiresAuth();
    const installation = await getInstallationStatus(session.user.id);

    const header = (
        <DashboardHeader
            title="Repositories"
            description="All public and private repositories available to the GitHub App."
        />
    );

    if (!installation.connected) {
        return (
            <>
                {header}
                <ConnectGithubState description="Install the GitHub App first to see and index your repositories." />
            </>
        );
    }

    return (
        <>
            {header}
            <DashboardPage>
                <PageIntro
                    eyebrow={`@${installation.accountLogin ?? "github"}`}
                    title="Your"
                    outline="repositories."
                    description="Index a repository to ground reviews and chat answers in its full source, not just the diff."
                />
                <RepoList />
            </DashboardPage>
        </>
    );
}
