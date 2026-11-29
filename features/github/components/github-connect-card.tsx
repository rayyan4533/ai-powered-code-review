"use client";

import { ArrowSquareOut, GithubLogo, Plugs, CheckCircle } from "@phosphor-icons/react";

import type { GithubInstallationStatus } from "@/features/dashboard/lib/types";
import { statusBadge, statusButtonClass } from "@/features/dashboard/lib/status-style";
import { getGitHubInstallUrl } from "@/features/github/utils/github-app";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { disconnectGithubApp } from "../actions";

type GithubConnectCardProps = {
    userId: string;
    installation: GithubInstallationStatus;
};

const PERMISSIONS = [
    ["Repositories", "Read the repositories you select, public and private"],
    ["Webhooks", "Receive pull request opened / synchronized events"],
    ["Pull requests", "Post AI-generated review comments"],
] as const;

export function GithubConnectCard({ userId, installation }: GithubConnectCardProps) {
    const { connected, accountLogin, installedAt } = installation;
    // Install URL encodes userId so the callback can associate the installation
    const installUrl = getGitHubInstallUrl(userId);

    return (
        <div className="gap-6 grid lg:grid-cols-[1fr_320px]">
            <section className={cn("bg-card border rounded-sm", connected ? "border-success/40" : "border-border")}>
                <header className="flex justify-between items-start gap-4 p-5 border-border border-b">
                    <div className="flex items-center gap-4">
                        <span
                            className={cn(
                                "flex justify-center items-center border rounded-sm size-12",
                                connected ? "border-success/40 bg-success/10 text-success" : "border-border bg-muted"
                            )}
                        >
                            <GithubLogo className="size-6" weight="fill" />
                        </span>
                        <div>
                            <h3 className="font-semibold text-lg tracking-tight">RayCode Reviewer</h3>
                            <p className="font-mono text-muted-foreground text-xs">
                                {connected ? `Installed on @${accountLogin}` : "Not installed"}
                            </p>
                        </div>
                    </div>
                    <span className={statusBadge(connected ? "success" : "neutral")}>
                        {connected ? "Connected" : "Not connected"}
                    </span>
                </header>

                <ul className="divide-y divide-border">
                    {PERMISSIONS.map(([title, body]) => (
                        <li key={title} className="flex items-start gap-3 px-5 py-3.5">
                            <CheckCircle
                                weight={connected ? "fill" : "regular"}
                                className={cn("mt-0.5 size-4 shrink-0", connected ? "text-success" : "text-muted-foreground")}
                            />
                            <div>
                                <p className="label-mono">{title}</p>
                                <p className="text-muted-foreground text-sm">{body}</p>
                            </div>
                        </li>
                    ))}
                </ul>

                <footer className="flex flex-wrap items-center gap-3 p-5 border-border border-t">
                    {connected ? (
                        <form action={disconnectGithubApp}>
                            <Button type="submit" variant="outline" className={statusButtonClass.danger}>
                                <Plugs />
                                Disconnect
                            </Button>
                        </form>
                    ) : (
                        <Button nativeButton={false} render={<a href={installUrl} />}>
                            <GithubLogo />
                            Install GitHub App
                            <ArrowSquareOut className="opacity-80" />
                        </Button>
                    )}
                    {connected && installedAt ? (
                        <span className="font-mono text-muted-foreground text-xs">
                            since {new Date(installedAt).toLocaleDateString()}
                        </span>
                    ) : null}
                </footer>
            </section>

            <aside className="flex flex-col gap-4 bg-card p-5 border border-border rounded-sm">
                <p className="eyebrow">How it works</p>
                <ol className="space-y-4">
                    {[
                        "Install the app on your account or organization.",
                        "Index a repository so reviews see the whole codebase.",
                        "Open a PR — a review is posted within a minute or two.",
                    ].map((step, i) => (
                        <li key={step} className="flex gap-3">
                            <span className="font-mono text-primary text-xs">0{i + 1}</span>
                            <span className="text-muted-foreground text-sm">{step}</span>
                        </li>
                    ))}
                </ol>
            </aside>
        </div>
    );
}
