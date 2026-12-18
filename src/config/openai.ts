import "dotenv/config";
import OpenAI from "openai";

export interface OpenAIConfiguration {
  client: OpenAI;
  model: string;
}

export function createOpenAIConfiguration(): OpenAIConfiguration {
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    throw new Error(
      "OPENAI_API_KEY is missing. Add your OpenAI API key to the .env file and try again.",
    );
  }

  return {
    client: new OpenAI({ apiKey }),
    model: process.env.OPENAI_MODEL?.trim() || "gpt-4.1-mini",
  };
}
