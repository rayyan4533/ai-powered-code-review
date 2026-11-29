export const DASHBOARD_ROUTES = {
    overview: "/dashboard",
    repos: "/dashboard/repos",
    chat: "/dashboard/chat",
    pullRequest: "/dashboard/pull-request",
    github: "/dashboard/github",
    settings: "/dashboard/settings",
} as const;

export type DashboardRoute =
    (typeof DASHBOARD_ROUTES)[keyof typeof DASHBOARD_ROUTES];

export const DASHBOARD_NAV_GROUPS = [
    {
        label: "Workspace",
        items: [
            {
                title: "Overview",
                href: DASHBOARD_ROUTES.overview,
                icon: "layout-dashboard" as const,
            },
            {
                title: "Pull Requests",
                href: DASHBOARD_ROUTES.pullRequest,
                icon: "pull-request" as const,
            },
            {
                title: "Repositories",
                href: DASHBOARD_ROUTES.repos,
                icon: "folder-git-2" as const,
            },
            {
                title: "Codebase Chat",
                href: DASHBOARD_ROUTES.chat,
                icon: "chat" as const,
            },
        ],
    },
    {
        label: "Account",
        items: [
            {
                title: "GitHub App",
                href: DASHBOARD_ROUTES.github,
                icon: "github" as const,
            },
            {
                title: "Settings",
                href: DASHBOARD_ROUTES.settings,
                icon: "settings" as const,
            },
        ],
    },
] as const;

/** Flat list of every nav item, for places that don't need grouping. */
export type DashboardNavItem = (typeof DASHBOARD_NAV_GROUPS)[number]["items"][number];
export const DASHBOARD_NAV_ITEMS: DashboardNavItem[] = DASHBOARD_NAV_GROUPS.flatMap(
    (group): DashboardNavItem[] => [...group.items]
);
