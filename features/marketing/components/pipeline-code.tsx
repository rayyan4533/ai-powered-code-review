/**
 * Hero code panel: the PR review workflow written as durable steps,
 * each with a "COMPLETED | 1.2S" pill — mirrors the real Inngest function.
 */

type Token = [string, string?];

const K = "text-muted-foreground"; // keywords / punctuation
const S = "text-success"; // strings
const F = "text-info"; // function calls
const P = "text-primary font-semibold"; // step.run

const HEAD: Token[][] = [
    [["import { ", K], ["fetchPrFiles, searchCodebase", S], [" } from ", K], ['"./review"', K]],
    [],
    [["export default ", K], ["inngest.createFunction(", K]],
    [["  { id: ", K], ['"review-pr"', K], [", retries: ", K], ["3", K], [" },", K]],
    [["  { event: ", K], ['"github/pr.opened"', K], [" },", K]],
    [["  async ({ event, step }) => {", K]],
];

const STEPS: { lines: Token[][]; time: string }[] = [
    {
        lines: [
            [["    const files = await ", K], ["step", P], [".", K], ["run", P], ["(", K]],
            [['      "fetch-pr-files",', K]],
            [["      () => ", K], ["fetchPrFiles", F], ["(event.data)", K]],
            [["    );", K]],
        ],
        time: "0.4S",
    },
    {
        lines: [
            [["    const context = await ", K], ["step", P], [".", K], ["run", P], ["(", K]],
            [['      "search-codebase",', K]],
            [["      () => ", K], ["searchCodebase", F], ["(files)", K]],
            [["    );", K]],
        ],
        time: "1.1S",
    },
    {
        lines: [
            [["    const review = await ", K], ["step", P], [".", K], ["run", P], ["(", K]],
            [['      "generate-review",', K]],
            [["      () => ", K], ["generateReview", F], ["(files, context)", K]],
            [["    );", K]],
        ],
        time: "6.2S",
    },
    {
        lines: [
            [["    await ", K], ["step", P], [".", K], ["run", P], ['("post-comment",', K]],
            [["      () => ", K], ["postComment", F], ["(review));", K]],
        ],
        time: "0.3S",
    },
];

const TAIL: Token[][] = [[["  }", K]], [[");", K]]];

function Line({ tokens }: { tokens: Token[] }) {
    return (
        <div className="min-h-[1.6em] whitespace-pre">
            {tokens.map(([text, cls], i) => (
                <span key={i} className={cls ?? "text-foreground"}>
                    {text}
                </span>
            ))}
        </div>
    );
}

export function PipelineCode() {
    return (
        <div className="font-mono text-[11px] sm:text-[12.5px] leading-[1.6]">
            {HEAD.map((t, i) => (
                <Line key={`h${i}`} tokens={t} />
            ))}
            {STEPS.map((step, i) => (
                <div key={i} className="relative my-2">
                    <span className="hidden sm:inline-flex top-1/2 -left-4 absolute items-center bg-success/10 px-2.5 py-0.5 border border-success/50 rounded-full text-[10px] text-success uppercase tracking-[0.08em] whitespace-nowrap -translate-x-full -translate-y-1/2">
                        Completed | {step.time}
                    </span>
                    <div className="pl-3 border-success/60 border-l-2 rounded-l-md">
                        {step.lines.map((t, j) => (
                            <Line key={j} tokens={t} />
                        ))}
                    </div>
                </div>
            ))}
            {TAIL.map((t, i) => (
                <Line key={`t${i}`} tokens={t} />
            ))}
        </div>
    );
}
