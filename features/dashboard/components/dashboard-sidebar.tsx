import Link from "next/link";

import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { DashboardNav } from "@/features/dashboard/components/dashboard-nav";
import { SidebarUserButton } from "@/features/dashboard/components/sidebar-user-button";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
    SidebarSeparator,
} from "@/components/ui/sidebar";
import { UserMenuUser } from "@/features/auth/components/user-menu";
import { LogoMark } from "@/components/brand/logo";

type DashboardSidebarProps = {
    user: UserMenuUser;
    plan?: string;
};

export function DashboardSidebar({ user, plan = "Free" }: DashboardSidebarProps) {
    return (
        <Sidebar collapsible="icon">
            <SidebarHeader className="border-sidebar-border border-b h-14 justify-center">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            tooltip="RayCode"
                            className="hover:bg-transparent"
                            render={
                                <Link href={DASHBOARD_ROUTES.overview}>
                                    <span className="flex justify-center items-center size-8 shrink-0">
                                        <LogoMark />
                                    </span>
                                    <span className="group-data-[collapsible=icon]:hidden flex items-center gap-2 leading-none">
                                        <span className="font-semibold text-base tracking-tight">RAYCODE</span>
                                        <span className="label-mono text-[9px] text-muted-foreground">Review</span>
                                    </span>
                                </Link>
                            }
                        />
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent className="pt-2">
                <DashboardNav />
            </SidebarContent>
            <SidebarFooter>
                <SidebarSeparator />
                <SidebarUserButton user={user} plan={plan} />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}
