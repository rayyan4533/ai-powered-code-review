/**
 * Settings page body with Profile, Plan & billing, and Appearance tabs.
 *
 * Profile fields are read-only (sourced from GitHub). The plan tab shows usage
 * and a Free vs Pro comparison with upgrade/cancel actions.
 */

"use client";

import { format } from "date-fns";
import { useTheme } from "next-themes";
import { Check, Desktop, Moon, Sun } from "@phosphor-icons/react";

import { UpgradeButton } from "@/features/billing/components/upgrade-button";
import { CancelSubscriptionButton } from "@/features/billing/components/cancel-subscription-button";
import type { SubscriptionPlan, UserSubscription } from "@/features/dashboard/lib/types";
import { PLAN_DETAILS } from "@/features/settings/lib/plan-details";
import { SettingsProfile } from "@/features/settings/types";
import { UsageSummary } from "@/features/billing/server/usage";
import { getDisplayName, getInitials } from "@/features/auth/components/user-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { statusBadge } from "../lib/status-style";
import { Panel } from "./panels";

type SettingsContentProps = {
    profile: SettingsProfile;
    subscription: UserSubscription;
    usage: UsageSummary;
};

const PLAN_PRICES: Record<SubscriptionPlan, string> = {
    free: "₹0",
    pro: "Pro",
};

function ProfileTab({ profile }: { profile: SettingsProfile }) {
    const displayName = getDisplayName(profile);
    const memberSince = format(new Date(profile.memberSince), "MMMM d, yyyy");

    return (
        <Panel title="Profile" bodyClassName="flex flex-col gap-6 p-5">
            <div className="flex items-center gap-4">
                <Avatar size="lg">
                    {profile.image ? <AvatarImage src={profile.image} alt={displayName} /> : null}
                    <AvatarFallback>{getInitials(profile)}</AvatarFallback>
                </Avatar>
                <div>
                    <p className="font-semibold text-lg tracking-tight">{displayName}</p>
                    <p className="font-mono text-muted-foreground text-xs">Member since {memberSince}</p>
                </div>
            </div>
            <div className="gap-4 grid sm:grid-cols-2">
                <div className="gap-2 grid">
                    <Label htmlFor="name" className="text-muted-foreground label-mono">Display name</Label>
                    <Input id="name" defaultValue={profile.name} readOnly />
                </div>
                <div className="gap-2 grid">
                    <Label htmlFor="email" className="text-muted-foreground label-mono">Email</Label>
                    <Input id="email" type="email" defaultValue={profile.email} readOnly />
                </div>
            </div>
            <p className="text-muted-foreground text-xs">
                Profile details come from GitHub. Update them in your GitHub account settings.
            </p>
        </Panel>
    );
}

function PlanTab({ subscription, usage }: { subscription: UserSubscription; usage: UsageSummary }) {
    const current = subscription.plan;
    const renewal = subscription.renewsAt ? format(new Date(subscription.renewsAt), "MMMM d, yyyy") : null;
    const pct = usage.limit === null ? 100 : Math.min(100, Math.round((usage.used / usage.limit) * 100));

    return (
        <div className="flex flex-col gap-6">
            <Panel
                title="This month"
                action={
                    <span className={statusBadge(subscription.status === "canceled" ? "warning" : "success")}>
                        {subscription.status}
                    </span>
                }
                bodyClassName="flex flex-col gap-3 p-5"
            >
                <div className="flex items-baseline gap-2">
                    <span className="font-semibold text-4xl tabular-nums tracking-tight">{usage.used}</span>
                    <span className="font-mono text-muted-foreground text-sm">/ {usage.limit ?? "∞"} AI reviews</span>
                </div>
                <div className="bg-muted rounded-full h-1.5 overflow-hidden">
                    <div className="bg-primary rounded-full h-full" style={{ width: `${pct}%` }} />
                </div>
                {renewal ? (
                    <p className="font-mono text-muted-foreground text-xs">
                        {subscription.status === "canceled" ? "Access ends" : "Renews"} {renewal}
                    </p>
                ) : null}
            </Panel>

            <div className="gap-px grid sm:grid-cols-2 bg-border border border-border rounded-sm overflow-hidden">
                {(["free", "pro"] as const).map((plan) => {
                    const details = PLAN_DETAILS[plan];
                    const isCurrent = plan === current;
                    return (
                        <div key={plan} className={cn("flex flex-col gap-5 bg-card p-6", plan === "pro" && "bg-grain")}>
                            <div className="flex justify-between items-center">
                                <span className={plan === "pro" ? "eyebrow" : "text-muted-foreground label-mono"}>
                                    {details.label}
                                </span>
                                {isCurrent ? <span className={statusBadge("primary")}>Current</span> : null}
                            </div>
                            <p className="font-semibold text-3xl uppercase tracking-tight">
                                {plan === "pro" ? <span className="text-outline">Unlimited</span> : PLAN_PRICES.free}
                            </p>
                            <ul className="flex flex-col gap-2">
                                {details.features.map((feature) => (
                                    <li key={feature} className="flex items-start gap-2 text-muted-foreground text-sm">
                                        <Check className="mt-0.5 size-4 text-primary shrink-0" />
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-auto">
                                {plan === "pro" && current === "free" ? <UpgradeButton className="w-full" /> : null}
                                {plan === "pro" && current === "pro" ? (
                                    <CancelSubscriptionButton disabled={subscription.status === "canceled"} />
                                ) : null}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

const THEMES = [
    { value: "dark", label: "Dark", icon: Moon },
    { value: "light", label: "Light", icon: Sun },
    { value: "system", label: "System", icon: Desktop },
] as const;

function AppearanceTab() {
    const { theme, setTheme } = useTheme();

    return (
        <Panel title="Theme" bodyClassName="grid sm:grid-cols-3 gap-3 p-5">
            {THEMES.map(({ value, label, icon: Icon }) => {
                const active = theme === value;
                return (
                    <button
                        key={value}
                        type="button"
                        onClick={() => setTheme(value)}
                        aria-pressed={active}
                        className={cn(
                            "flex flex-col items-start gap-3 p-4 border rounded-sm text-left transition-colors",
                            active ? "border-primary bg-primary/5" : "border-border hover:border-foreground/40"
                        )}
                    >
                        <Icon className={cn("size-5", active ? "text-primary" : "text-muted-foreground")} />
                        <span className="label-mono">{label}</span>
                    </button>
                );
            })}
        </Panel>
    );
}

export function SettingsContent({ profile, subscription, usage }: SettingsContentProps) {
    return (
        <Tabs defaultValue="profile" className="w-full max-w-3xl">
            <TabsList>
                <TabsTrigger value="profile">Profile</TabsTrigger>
                <TabsTrigger value="plan">Plan &amp; billing</TabsTrigger>
                <TabsTrigger value="appearance">Appearance</TabsTrigger>
            </TabsList>

            <TabsContent value="profile" className="mt-6">
                <ProfileTab profile={profile} />
            </TabsContent>
            <TabsContent value="plan" className="mt-6">
                <PlanTab subscription={subscription} usage={usage} />
            </TabsContent>
            <TabsContent value="appearance" className="mt-6">
                <AppearanceTab />
            </TabsContent>
        </Tabs>
    );
}
