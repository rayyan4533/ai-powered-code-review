import { requiresAuth } from "@/features/auth/actions";
import { getUserSubscription } from "@/features/billing/server/subscription";
import { DashboardShell } from "@/features/dashboard/components/dashboard-shell";
import { PLAN_DETAILS } from "@/features/settings/lib/plan-details";
import React from "react";

export default async function DashBoardLayout({ children }: { children: React.ReactNode }) {
    const session = await requiresAuth();
    const subscription = await getUserSubscription(session.user.id);

    return (
        <DashboardShell user={session.user} plan={PLAN_DETAILS[subscription.plan].label}>
            {children}
        </DashboardShell>
    );
}
