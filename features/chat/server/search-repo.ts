import { getPineconeIndex } from "@/features/pinecone/client";
import { buildRepoNamespace } from "@/features/repo-sync/server/repo-sync";
import { ChatSnippet } from "../types";

const DEFAULT_TOP_K = 7;

export async function searchRepoChunks(
    repoFullName: string,
    query: string,
    topK = DEFAULT_TOP_K
): Promise<ChatSnippet[]> {
    const namespace = buildRepoNamespace(repoFullName);
    const index = getPineconeIndex();

    try {
        const response = await index.namespace(namespace).searchRecords({
            query: { topK, inputs: { text: query } },
        });

        const snippets: ChatSnippet[] = [];

        for (const hit of response.result.hits) {
            const fields = hit.fields as { text?: string; filePath?: string } | undefined;
            if (!fields?.text) {
                continue;
            }

            snippets.push({
                id: hit._id,
                filePath: fields.filePath ?? "unknown",
                text: fields.text,
                score: hit._score,
            });
        }

        return snippets;
    } catch (error) {
        console.error(`Error searching Pinecone for repo ${repoFullName}:`, error);
        return [];
    }
}
