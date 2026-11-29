import Link from "next/link";

import { Logo } from "@/components/brand/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="grid lg:grid-cols-2 bg-background min-h-svh">
            <aside className="hidden relative lg:flex flex-col justify-between bg-card bg-grain p-12 border-border border-r overflow-hidden">
                <div className="absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)] pointer-events-none" />
                <Link href="/" className="relative w-fit">
                    <Logo />
                </Link>
                <div className="relative flex flex-col gap-6">
                    <p className="eyebrow">AI code review</p>
                    <p className="font-semibold text-6xl uppercase leading-[0.92] tracking-[-0.03em]">
                        Review
                        <br />
                        every
                        <br />
                        <span className="text-outline">change.</span>
                    </p>
                    <p className="max-w-sm text-muted-foreground">
                        Grounded in your whole repository, posted straight to the pull request.
                    </p>
                </div>
                <div className="relative flex gap-2">
                    {["fetch-pr-files", "search-codebase", "generate-review"].map((step) => (
                        <span
                            key={step}
                            className="inline-flex items-center bg-success/10 px-2.5 py-0.5 border border-success/50 rounded-full font-mono text-[10px] text-success uppercase tracking-[0.08em]"
                        >
                            {step}
                        </span>
                    ))}
                </div>
            </aside>
            <main className="flex flex-col justify-center items-center p-6 sm:p-12">
                <Link href="/" className="lg:hidden mb-10">
                    <Logo />
                </Link>
                <div className="w-full max-w-sm">{children}</div>
            </main>
        </div>
    );
}
