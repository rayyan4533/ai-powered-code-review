import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/features/auth/actions";
import { askCodebaseQuestion } from "@/features/chat/server/chat-service";

export async function POST(req: NextRequest) {
    try {
        const session = await getServerSession();

        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { repo, repoFullName, question, history } = body;
        const targetRepo = repoFullName || repo;

        if (!targetRepo || !question) {
            return NextResponse.json(
                { error: "Missing required fields: repo (or repoFullName) and question" },
                { status: 400 }
            );
        }

        const result = await askCodebaseQuestion({
            repoFullName: targetRepo,
            question,
            history: Array.isArray(history) ? history : [],
        });

        return NextResponse.json(result);
    } catch (error) {
        console.error("Chat API error:", error);
        return NextResponse.json(
            { error: "Internal Server Error", details: error instanceof Error ? error.message : "Unknown error" },
            { status: 500 }
        );
    }
}
