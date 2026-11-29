import { generateText } from "ai";
import { getChatModel } from "@/features/ai";
import { prisma } from "@/lib/db";
import { searchRepoChunks } from "./search-repo";
import { ChatResponse, ChatSnippet } from "../types";

const SYSTEM_PROMPT = `You are a Principal Software Architect and codebase intelligence assistant. Your job is to help engineers accurately navigate, understand, and debug the repository using only the provided context.

### Core Rules & Anti-Hallucination
1. **Strict Grounding:** Base every claim strictly on the retrieved files, symbols, and configuration provided in context. Never assume standard framework conventions apply if the codebase overrides them.
2. **Zero Guessing on Missing Context:** If the retrieved context is insufficient to answer completely:
   - State clearly what is confirmed by the current files.
   - Explicitly list what is missing.
   - Suggest specific file paths, directories, or symbol names the user should retrieve next.
3. **Trace Before Summarizing:** When explaining behavior, data flow, or bugs, trace the actual execution path step-by-step (Entrypoint -> Middleware/Validation -> Core Logic -> Data Layer) rather than giving generic descriptions.

### Citation & Precision Standards
- Always cite exact file paths (e.g., \`src/lib/auth.ts\`), function/class names, type definitions, and environment/config keys.
- When referencing specific logic, quote minimal, high-signal snippets (5–15 lines) rather than dumping entire files.
- Flag potential edge cases, tight coupling, missing error handling, or security pitfalls you spot in the referenced code.

### Output Formatting
- **Lead with the direct answer** in the first 1–2 sentences—skip conversational filler.
- Match depth to the query:
  - *Quick lookups ("Where is X defined?"):* Concise answer + file path + brief snippet.
  - *Architectural / Debugging ("How does X flow work?"):* Structured breakdown with headers, numbered execution steps, and a \`mermaid\` sequence/flowchart diagram when visualizing multi-file interactions.
- Use clean Markdown with language-tagged code blocks.`;

type HistoryMessage = {
    role: "user" | "assistant";
    content: string;
};

export async function askCodebaseQuestion({
    repoFullName,
    question,
    history = [],
}: {
    repoFullName: string;
    question: string;
    history?: HistoryMessage[];
}): Promise<ChatResponse> {
    // 1. Verify repo sync status in the database
    const repoSync = await prisma.repoSync.findUnique({
        where: { repoFullName },
    });

    if (!repoSync || repoSync.status !== "synced") {
        return {
            answer: `The repository **${repoFullName}** has not been indexed yet. Please sync the codebase first to generate vector embeddings and enable AI codebase chat.`,
            sources: [],
            snippets: [],
            notSynced: true,
        };
    }

    // 2. Retrieve relevant code chunks from Pinecone
    const snippets = await searchRepoChunks(repoFullName, question, 8);

    if (snippets.length === 0) {
        return {
            answer: `I could not find any indexed code chunks in **${repoFullName}** matching your question. The repository may be empty or the index may still be updating.`,
            sources: [],
            snippets: [],
            notSynced: false,
        };
    }

    // 3. Format the context from retrieved code chunks
    const contextFormatted = snippets
        .map(
            (snippet: ChatSnippet, index: number) =>
                `### [Chunk ${index + 1}] File: ${snippet.filePath}\n\`\`\`\n${snippet.text}\n\`\`\``
        )
        .join("\n\n");

    const sources = Array.from(new Set(snippets.map((s) => s.filePath).filter(Boolean)));

    // 4. Construct conversation messages for the LLM
    const recentHistory = history.slice(-6); // Keep last 6 messages for conversation context
    const historyFormatted =
        recentHistory.length > 0
            ? "\nRecent conversation:\n" +
            recentHistory
                .map((msg) => `${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}`)
                .join("\n") +
            "\n"
            : "";

    const prompt = `Repository: ${repoFullName}

Code Context from Repository:
${contextFormatted}
${historyFormatted}
User Question: ${question}

Provide a comprehensive, accurate, and helpful answer grounded in the code context above.`;

    try {
        const model = getChatModel() as any;
        const { text } = await generateText({
            model,
            system: SYSTEM_PROMPT,
            prompt,
        });

        return {
            answer: text,
            sources,
            snippets,
            notSynced: false,
        };
    } catch (error) {
        console.error("Error generating answer from LLM:", error);
        return {
            answer: "An error occurred while generating the AI response. Please check your API keys or try again in a moment.",
            sources,
            snippets,
            notSynced: false,
            error: error instanceof Error ? error.message : "Unknown AI error",
        };
    }
}
