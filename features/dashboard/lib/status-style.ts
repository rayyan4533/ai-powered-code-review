import { cn } from "@/lib/utils";

/** Background, border, and text colors for inline status pills ("COMPLETED | 1.2S" style). */
export const statusBadgeClass = {
    success: "border-success/40 bg-success/10 text-success",
    warning: "border-warning/40 bg-warning/10 text-warning",
    danger: "border-destructive/40 bg-destructive/10 text-destructive",
    info: "border-info/40 bg-info/10 text-info",
    primary: "border-primary/40 bg-primary/10 text-primary",
    neutral: "border-border bg-muted text-muted-foreground",
} as const;

export type StatusTone = keyof typeof statusBadgeClass;

/** Button variants for primary actions like "Install" or "Disconnect". */
export const statusButtonClass = {
    success: "border-success/50 bg-success/15 text-success hover:bg-success/25",
    danger: "border-destructive/50 bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive",
    warning: "border-warning/50 bg-warning/10 text-warning hover:bg-warning/20",
} as const;

/**
 * Builds a complete className string for a small status pill.
 *
 * @param tone - Semantic color from `statusBadgeClass` keys.
 * @param className - Optional extra classes (e.g. `gap-1` when an icon is inside).
 * @returns A merged Tailwind class string ready for a `<span>`.
 */
export function statusBadge(tone: StatusTone, className?: string) {
    return cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] whitespace-nowrap",
        statusBadgeClass[tone],
        className
    );
}

/** Maps a PullRequest.status value to a pill tone and label. */
export function prStatusMeta(status: string): { tone: StatusTone; label: string } {
    switch (status) {
        case "reviewed":
            return { tone: "success", label: "Reviewed" };
        case "processing":
            return { tone: "info", label: "Reviewing" };
        case "rate_limited":
            return { tone: "warning", label: "Limit reached" };
        case "failed":
            return { tone: "danger", label: "Failed" };
        default:
            return { tone: "neutral", label: "Queued" };
    }
}

/** Maps a RepoSync.status value to a pill tone. */
export function syncStatusTone(status: string | null | undefined): StatusTone {
    switch (status) {
        case "synced":
            return "success";
        case "syncing":
        case "pending":
            return "info";
        case "failed":
            return "danger";
        default:
            return "neutral";
    }
}
