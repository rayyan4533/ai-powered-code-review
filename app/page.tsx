import type { Metadata } from "next";
import Link from "next/link";
import {
    ArrowRight,
    ArrowsClockwise,
    ChatCenteredDots,
    Check,
    GitPullRequest,
    GithubLogo,
    MagnifyingGlass,
    ShieldCheck,
    Lightning,
    TreeStructure,
} from "@phosphor-icons/react/dist/ssr";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { getServerSession } from "@/features/auth/actions";
import { SIGN_IN_PATH } from "@/features/auth/utils";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { PipelineCode } from "@/features/marketing/components/pipeline-code";
import { PLAN_DETAILS } from "@/features/settings/lib/plan-details";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
    title: { absolute: "RayCode — AI code review for every pull request" },
};

const NAV = [
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#how" },
    { label: "Pricing", href: "#pricing" },
];

const FEATURES = [
    {
        icon: GitPullRequest,
        title: "Reviews on every PR",
        body: "Opened, reopened or pushed to — a review lands as a PR comment automatically.",
    },
    {
        icon: MagnifyingGlass,
        title: "Grounded in your code",
        body: "Diffs are checked against your indexed repository, not reviewed in isolation.",
    },
    {
        icon: ChatCenteredDots,
        title: "Chat with the codebase",
        body: "Ask how auth works or where a model is used. Answers cite the files they came from.",
    },
    {
        icon: ArrowsClockwise,
        title: "Durable by design",
        body: "Each review runs as retried steps. A flaky API call never drops a review.",
    },
    {
        icon: ShieldCheck,
        title: "Private repos welcome",
        body: "The GitHub App only sees the repositories you choose. Revoke it any time.",
    },
    {
        icon: Lightning,
        title: "Minutes, not days",
        body: "Feedback arrives while the context is still in your head, before a human looks.",
    },
];

const STEPS = [
    { title: "Install", body: "Add the GitHub App to your account or org and pick repositories." },
    { title: "Index", body: "Sync a repo once. RayCode chunks and embeds it for retrieval." },
    { title: "Ship", body: "Open a pull request. A grounded review is posted back in minutes." },
];

export default async function Home() {
    const session = await getServerSession();
    const signedIn = Boolean(session);
    const primaryHref = signedIn ? DASHBOARD_ROUTES.overview : SIGN_IN_PATH;
    const primaryLabel = signedIn ? "Open dashboard" : "Start free";

    return (
        <div className="flex flex-col bg-background bg-grain min-h-svh">
            {/* Top accent rule */}
            <div className="bg-primary h-0.5" />

            <header className="top-0 z-30 sticky bg-background/80 backdrop-blur border-border/60 border-b">
                <div className="flex items-center gap-6 mx-auto px-4 sm:px-8 w-full max-w-7xl h-16">
                    <Link href="/" aria-label="RayCode home">
                        <Logo />
                    </Link>
                    <nav className="hidden md:flex items-center gap-7 ml-6">
                        {NAV.map((item) => (
                            <a key={item.href} href={item.href} className="text-muted-foreground hover:text-foreground transition-colors label-mono">
                                {item.label}
                            </a>
                        ))}
                    </nav>
                    <div className="flex items-center gap-2 sm:gap-4 ml-auto">
                        <ModeToggle />
                        {!signedIn ? (
                            <Link href={SIGN_IN_PATH} className="hidden sm:inline text-foreground hover:text-primary transition-colors label-mono">
                                Sign in
                            </Link>
                        ) : null}
                        <Button
                            nativeButton={false}
                            render={<Link href={primaryHref} />}
                            className="bg-foreground hover:bg-foreground/85 text-background"
                        >
                            {primaryLabel}
                        </Button>
                    </div>
                </div>
            </header>

            <main className="flex-1">
                {/* Hero */}
                <section className="items-center gap-12 lg:gap-8 grid lg:grid-cols-[1.05fr_1fr] mx-auto px-4 sm:px-8 pt-16 lg:pt-24 pb-20 w-full max-w-7xl">
                    <div className="flex flex-col gap-8">
                        <p className="eyebrow">AI code review · grounded in your codebase</p>
                        <h1 className="font-semibold text-[clamp(2.75rem,8vw,5.75rem)] uppercase leading-[0.92] tracking-[-0.03em]">
                            Ship every
                            <br />
                            pull request
                            <br />
                            <span className="text-outline">reviewed.</span>
                        </h1>
                        <p className="max-w-xl text-muted-foreground text-lg leading-relaxed">
                            RayCode is the fastest way to get a second pair of eyes on every change. It reads the diff,
                            searches your whole repository for context, and posts a review on GitHub — automatically.
                        </p>
                        <div className="flex flex-wrap gap-3">
                            <Button
                                variant="outline"
                                size="lg"
                                nativeButton={false}
                                render={<Link href={signedIn ? DASHBOARD_ROUTES.github : SIGN_IN_PATH} />}
                                className="px-5 h-12"
                            >
                                <GithubLogo weight="fill" />
                                Install GitHub App
                            </Button>
                            <Button size="lg" nativeButton={false} render={<Link href={primaryHref} />} className="px-6 h-12">
                                {primaryLabel}
                                <ArrowRight />
                            </Button>
                        </div>
                    </div>

                    <div className="relative bg-card/60 lg:bg-transparent p-5 lg:p-0 lg:pl-44 border lg:border-0 border-border rounded-sm overflow-x-auto lg:overflow-hidden lg:[mask-image:linear-gradient(to_right,black_88%,transparent)]">
                        <PipelineCode />
                    </div>
                </section>

                {/* Stat strip */}
                <section className="border-border border-y">
                    <div className="grid grid-cols-2 lg:grid-cols-4 mx-auto w-full max-w-7xl">
                        {[
                            ["4", "Durable steps per review"],
                            ["3×", "Automatic retries"],
                            ["< 2 min", "Typical time to review"],
                            ["100%", "Of PRs on Pro"],
                        ].map(([value, label], i) => (
                            <div key={label} className={cn("flex flex-col gap-2 px-4 sm:px-8 py-8", i > 0 && "border-border lg:border-l", i % 2 === 1 && "border-l", i >= 2 && "border-t lg:border-t-0")}>
                                <span className="font-semibold text-3xl sm:text-4xl tracking-tight">{value}</span>
                                <span className="text-muted-foreground label-mono">{label}</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Features */}
                <section id="features" className="mx-auto px-4 sm:px-8 py-24 w-full max-w-7xl scroll-mt-16">
                    <SectionHeading eyebrow="Platform" title="Everything a reviewer" outline="needs." />
                    <div className="gap-px grid sm:grid-cols-2 lg:grid-cols-3 bg-border mt-12 border border-border">
                        {FEATURES.map(({ icon: Icon, title, body }, i) => (
                            <div key={title} className="group flex flex-col gap-4 bg-background hover:bg-card p-7 transition-colors">
                                <div className="flex justify-between items-center">
                                    <Icon className="size-6 text-primary" />
                                    <span className="font-mono text-[11px] text-muted-foreground">0{i + 1}</span>
                                </div>
                                <h3 className="font-semibold text-lg tracking-tight">{title}</h3>
                                <p className="text-muted-foreground text-sm leading-relaxed">{body}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* How it works */}
                <section id="how" className="bg-card/50 border-border border-y scroll-mt-16">
                    <div className="items-start gap-12 grid lg:grid-cols-2 mx-auto px-4 sm:px-8 py-24 w-full max-w-7xl">
                        <div className="flex flex-col gap-10">
                            <SectionHeading eyebrow="How it works" title="Three steps to" outline="ship." />
                            <ol className="flex flex-col">
                                {STEPS.map((step, i) => (
                                    <li key={step.title} className="flex gap-6 py-6 border-border border-t last:border-b">
                                        <span className="pt-1 font-mono text-primary text-sm">0{i + 1}</span>
                                        <div className="flex flex-col gap-1">
                                            <span className="font-semibold text-2xl uppercase tracking-tight">{step.title}</span>
                                            <span className="text-muted-foreground">{step.body}</span>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </div>
                        <SampleReview />
                    </div>
                </section>

                {/* Pricing */}
                <section id="pricing" className="mx-auto px-4 sm:px-8 py-24 w-full max-w-7xl scroll-mt-16">
                    <SectionHeading eyebrow="Pricing" title="Start free." outline="Scale later." />
                    <div className="gap-px grid md:grid-cols-2 bg-border mt-12 border border-border max-w-4xl">
                        {(["free", "pro"] as const).map((plan) => {
                            const details = PLAN_DETAILS[plan];
                            const pro = plan === "pro";
                            return (
                                <div key={plan} className={cn("flex flex-col gap-6 p-8", pro ? "bg-card" : "bg-background")}>
                                    <div className="flex justify-between items-center">
                                        <span className={pro ? "eyebrow" : "text-muted-foreground label-mono"}>{details.label}</span>
                                        {pro ? (
                                            <span className="bg-primary/10 px-2.5 py-0.5 border border-primary/40 rounded-full text-primary label-mono">
                                                Popular
                                            </span>
                                        ) : null}
                                    </div>
                                    <p className="font-semibold text-4xl uppercase tracking-tight">
                                        {pro ? <span className="text-outline">Unlimited</span> : "5 / month"}
                                    </p>
                                    <ul className="flex flex-col gap-3">
                                        {details.features.map((f) => (
                                            <li key={f} className="flex gap-2 text-muted-foreground text-sm">
                                                <Check className="mt-0.5 size-4 text-primary shrink-0" />
                                                {f}
                                            </li>
                                        ))}
                                    </ul>
                                    <Button
                                        variant={pro ? "default" : "outline"}
                                        nativeButton={false}
                                        render={<Link href={signedIn ? DASHBOARD_ROUTES.settings : SIGN_IN_PATH} />}
                                        className="mt-auto h-11"
                                    >
                                        {pro ? "Go Pro" : "Start free"}
                                    </Button>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* CTA */}
                <section className="border-border border-t">
                    <div className="flex lg:flex-row flex-col lg:justify-between lg:items-end gap-8 mx-auto px-4 sm:px-8 py-24 w-full max-w-7xl">
                        <h2 className="font-semibold text-[clamp(2.5rem,7vw,5rem)] uppercase leading-[0.92] tracking-[-0.03em]">
                            Make every merge
                            <br />
                            <span className="text-outline">boring.</span>
                        </h2>
                        <Button size="lg" nativeButton={false} render={<Link href={primaryHref} />} className="px-8 h-14 text-sm">
                            {primaryLabel}
                            <ArrowRight />
                        </Button>
                    </div>
                </section>
            </main>

            <footer className="border-border border-t">
                <div className="flex sm:flex-row flex-col sm:justify-between sm:items-center gap-4 mx-auto px-4 sm:px-8 py-8 w-full max-w-7xl">
                    <Logo wordmarkClassName="text-base" />
                    <span className="text-muted-foreground label-mono">© {new Date().getFullYear()} RayCode · Built on durable steps</span>
                </div>
            </footer>
        </div>
    );
}

function SectionHeading({ eyebrow, title, outline }: { eyebrow: string; title: string; outline: string }) {
    return (
        <div className="flex flex-col gap-4">
            <p className="eyebrow">{eyebrow}</p>
            <h2 className="font-semibold text-[clamp(2rem,5vw,3.5rem)] uppercase leading-[0.95] tracking-[-0.02em]">
                {title} <span className="text-outline">{outline}</span>
            </h2>
        </div>
    );
}

/** Static mock of a review comment as it appears on GitHub. */
function SampleReview() {
    return (
        <div className="bg-background shadow-[0_0_0_1px_var(--border),0_30px_80px_-30px_color-mix(in_oklch,var(--primary)_35%,transparent)] border border-border rounded-sm overflow-hidden">
            <div className="flex items-center gap-3 bg-card px-4 border-border border-b h-11">
                <TreeStructure className="size-4 text-primary" />
                <span className="font-mono text-muted-foreground text-xs">acme/api#482 · raycode-reviewer[bot]</span>
                <span className="inline-flex items-center bg-success/10 ml-auto px-2.5 py-0.5 border border-success/50 rounded-full text-success label-mono">
                    Reviewed
                </span>
            </div>
            <div className="flex flex-col gap-4 p-5 text-sm">
                <p className="font-semibold">Summary</p>
                <p className="text-muted-foreground">
                    Adds rate limiting to <code className="bg-muted px-1 rounded-sm font-mono text-primary text-xs">POST /sessions</code>.
                    The approach matches the existing middleware in{" "}
                    <code className="bg-muted px-1 rounded-sm font-mono text-primary text-xs">lib/limits.ts</code>.
                </p>
                <p className="mt-2 text-primary label-mono">Issues</p>
                <ul className="flex flex-col gap-2 text-muted-foreground">
                    <li className="flex gap-2">
                        <span className="font-mono text-warning text-xs">MED</span>
                        The limiter key uses the raw IP; behind the proxy every request shares one bucket.
                    </li>
                    <li className="flex gap-2">
                        <span className="font-mono text-info text-xs">LOW</span>
                        <span>
                            <code className="font-mono text-xs">WINDOW_MS</code> is duplicated from config — import it instead.
                        </span>
                    </li>
                </ul>
                <pre className="bg-[oklch(0.16_0.004_60)] mt-1 p-3 border border-border rounded-sm overflow-x-auto font-mono text-[oklch(0.92_0.004_85)] text-xs">
                    <span className="text-[oklch(0.68_0.19_30)]">- </span>const key = req.ip;{"\n"}
                    <span className="text-[oklch(0.8_0.14_158)]">+ </span>const key = req.headers[&quot;x-forwarded-for&quot;] ?? req.ip;
                </pre>
            </div>
        </div>
    );
}
