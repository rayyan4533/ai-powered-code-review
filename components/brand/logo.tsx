import { cn } from "@/lib/utils";

/** Square bracket-slash mark used in nav bars and the sidebar. */
export function LogoMark({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden
            className={cn("size-6 shrink-0", className)}
        >
            <path
                d="M11 7 L4 16 L11 25"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="square"
            />
            <path
                d="M21 7 L28 16 L21 25"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="square"
            />
            <path d="M18.5 5 L13.5 27" stroke="var(--primary)" strokeWidth="2.6" strokeLinecap="square" />
        </svg>
    );
}

/** Mark plus "RAYCODE" wordmark. */
export function Logo({ className, wordmarkClassName }: { className?: string; wordmarkClassName?: string }) {
    return (
        <span className={cn("inline-flex items-center gap-2", className)}>
            <LogoMark />
            <span className={cn("font-semibold text-lg tracking-tight leading-none", wordmarkClassName)}>
                RAYCODE
            </span>
        </span>
    );
}
