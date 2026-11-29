"use server";

import { getServerSession } from "@/features/auth/actions";
import { askCodebaseQuestion } from "../server/chat-service";
import { prisma } from "@/lib/db";
import { ChatResponse } from "../types";

export async function askRepoQuestionAction({
    repoFullName,
    question,
    history,
}: {
    repoFullName: string;
    question: string;
    history?: { role: "user" | "assistant"; content: string }[];
}): Promise<ChatResponse> {
    const session = await getServerSession();

    if (!session?.user) {
        return {
            answer: "You must be signed in to use Codebase Chat.",
            sources: [],
            snippets: [],
            error: "Unauthorized",
        };
    }

    if (!repoFullName || !question.trim()) {
        return {
            answer: "Please select a repository and enter a question.",
            sources: [],
            snippets: [],
            error: "Bad request",
        };
    }

    return askCodebaseQuestion({
        repoFullName,
        question: question.trim(),
        history,
    });
}

export async function getRepoSyncInfoAction(repoFullName: string) {
    const session = await getServerSession();

    if (!session?.user) {
        return null;
    }

    const sync = await prisma.repoSync.findUnique({
        where: { repoFullName },
        select: {
            status: true,
            chunkCount: true,
            syncedAt: true,
            branch: true,
        },
    });

    return sync;
}
