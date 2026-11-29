export type ChatSnippet = {
    id: string;
    filePath: string;
    text: string;
    score?: number;
};

export type ChatMessage = {
    id: string;
    role: "user" | "assistant";
    content: string;
    createdAt: string;
    sources?: string[];
    snippets?: ChatSnippet[];
    notSynced?: boolean;
};

export type ChatResponse = {
    answer: string;
    sources: string[];
    snippets: ChatSnippet[];
    notSynced?: boolean;
    error?: string;
};

export type RepoChatMeta = {
    fullName: string;
    name: string;
    defaultBranch: string;
    visibility: "public" | "private";
    syncStatus: string | null;
    chunkCount?: number;
    syncedAt?: string | null;
};
