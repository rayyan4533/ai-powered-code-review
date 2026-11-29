import type { Metadata } from "next";

import { requiresAuth } from "@/features/auth/actions";
import { DashboardHeader, DashboardPage, PageIntro } from "@/features/dashboard/components/dashboard-header";
import { GithubConnectCard } from "@/features/github/components/github-connect-card";
import { getInstallationStatus } from "@/features/github/server/installation";

export const metadata: Metadata = {
    title: "GitHub App",
};

export default async function DashboardGithubPage() {
    const session = await requiresAuth();
    const installation = await getInstallationStatus(session.user.id);

    return (
        <>
            <DashboardHeader
                title="GitHub App"
                description="Install or disconnect the reviewer app on your GitHub account."
            />
            <DashboardPage>
                <PageIntro
                    eyebrow="Integration"
                    title="GitHub"
                    outline="connection."
                    description="The app listens for pull request webhooks and posts reviews back as comments."
                />
                <GithubConnectCard userId={session.user.id} installation={installation} />
            </DashboardPage>
        </>
    );
}
