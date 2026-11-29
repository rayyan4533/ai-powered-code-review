import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { createOpenAI } from '@ai-sdk/openai';

export const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_APIKEY,
});

export const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export function getChatModel() {
  if (process.env.OPENAI_API_KEY) {
    const modelName = process.env.OPENAI_MODEL || "gpt-4o";
    return openai(modelName);
  }
  return openrouter("openrouter/free");
}
