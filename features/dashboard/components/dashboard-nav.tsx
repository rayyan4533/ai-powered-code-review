"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    SquaresFour,
    GitBranch,
    GitPullRequest,
    GithubLogo,
    Gear,
    ChatCenteredDots,
} from "@phosphor-icons/react";

import {
    DASHBOARD_NAV_GROUPS,
    type DashboardRoute,
} from "@/features/dashboard/lib/routes";
import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";

const NAV_ICONS = {
    "layout-dashboard": SquaresFour,
    "folder-git-2": GitBranch,
    "pull-request": GitPullRequest,
    chat: ChatCenteredDots,
    github: GithubLogo,
    settings: Gear,
} as const;

function isNavActive(pathname: string, href: DashboardRoute) {
    if (href === "/dashboard") {
        return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
}

export function DashboardNav() {
    const pathname = usePathname();

    return (
        <>
            {DASHBOARD_NAV_GROUPS.map((group) => (
                <SidebarGroup key={group.label}>
                    <SidebarGroupLabel className="label-mono text-muted-foreground/80">
                        {group.label}
                    </SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {group.items.map((item) => {
                                const Icon = NAV_ICONS[item.icon];
                                const active = isNavActive(pathname, item.href);

                                return (
                                    <SidebarMenuItem key={item.href}>
                                        <SidebarMenuButton
                                            isActive={active}
                                            tooltip={item.title}
                                            className="relative data-active:bg-sidebar-accent data-active:text-foreground data-active:before:absolute data-active:before:inset-y-1.5 data-active:before:left-0 data-active:before:w-0.5 data-active:before:bg-primary data-active:before:content-['']"
                                            render={
                                                <Link href={item.href}>
                                                    <Icon weight={active ? "fill" : "regular"} className={active ? "text-primary" : undefined} />
                                                    <span>{item.title}</span>
                                                </Link>
                                            }
                                        />
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            ))}
        </>
    );
}
